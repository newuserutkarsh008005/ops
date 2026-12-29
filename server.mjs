import { createServer } from 'node:http'
import { createReadStream, promises as fs } from 'node:fs'
import path from 'node:path'
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { PrismaClient } from '@prisma/client'

const root = path.dirname(fileURLToPath(import.meta.url))
const database = process.env.DATABASE_URL ? new PrismaClient() : null
const uploads = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(root, 'uploads')
const indexFile = path.join(uploads, 'photos.json')
const trashFile = path.join(uploads, 'trash.json')
const activityFile = path.join(uploads, 'activity.json')
const passwordFile = path.join(uploads, 'admin-password.json')
const port = Number(process.env.PORT || 4173)
let password = process.env.ADMIN_PASSWORD
const cloudUrl = process.env.CLOUDINARY_URL || ''
const cloudParts = /^cloudinary:\/\/([^:]+):([^@]+)@([^/]+)$/.exec(cloudUrl)
const cloudName = process.env.CLOUDINARY_CLOUD_NAME || cloudParts?.[3]
const cloudKey = process.env.CLOUDINARY_API_KEY || cloudParts?.[1]
const cloudSecret = process.env.CLOUDINARY_API_SECRET || cloudParts?.[2]
const sessions = new Set()
const mime = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.webmanifest':'application/manifest+json', '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.svg':'image/svg+xml' }

await fs.mkdir(uploads, { recursive: true })
if (database) {
  for (const file of [indexFile,trashFile,activityFile,passwordFile]) {
    const key = path.basename(file)
    const existing = await database.appState.findUnique({ where: { key } })
    if (!existing) {
      try {
        const value = JSON.parse(await fs.readFile(file, 'utf8'))
        await database.appState.createMany({ data: [{ key, value }], skipDuplicates: true })
      } catch (error) {
        if (error.code !== 'ENOENT') throw error
        if (key !== 'admin-password.json') await database.appState.createMany({ data: [{ key, value: [] }], skipDuplicates: true })
      }
    }
  }
} else {
  for (const file of [indexFile,trashFile,activityFile]) try { await fs.access(file) } catch { await fs.writeFile(file, '[]\n') }
}
async function readJson(file) {
  if (database) {
    const result = await database.appState.findUnique({ where: { key: path.basename(file) } })
    if (result) return result.value
    const error = new Error('ENOENT'); error.code = 'ENOENT'; throw error
  }
  return JSON.parse(await fs.readFile(file,'utf8'))
}
async function writeJson(file,value) {
  if (database) {
    await database.appState.upsert({ where: { key: path.basename(file) }, create: { key: path.basename(file), value }, update: { value } })
    return
  }
  await fs.writeFile(file,JSON.stringify(value,null,2)+'\n')
}
async function readList(file) {
  try {
    const value=await readJson(file)
    return Array.isArray(value)?value:[]
  } catch(error) {
    if(error.code!=='ENOENT')console.error(`Could not read ${path.basename(file)}; starting with an empty list.`,error.message)
    await writeJson(file,[])
    return []
  }
}
async function logAction(action,details={}) {
  const entries=await readList(activityFile)
  entries.unshift({action,...details,at:new Date().toISOString()})
  await writeJson(activityFile,entries.slice(0,500))
}
async function passwordMatches(candidate) {
  try {
    const stored=await readJson(passwordFile)
    const derived=scryptSync(candidate,stored.salt,64).toString('hex')
    return equalSecret(derived,stored.hash)
  } catch { return Boolean(password)&&equalSecret(candidate,password) }
}
function visible(photo) { return !photo.publishAt || new Date(photo.publishAt).getTime()<=Date.now() }
async function destroyCloudinary(publicId) {
  if(!cloudName||!cloudKey||!cloudSecret)throw new Error('Cloudinary is not configured on the server yet.')
  const timestamp=Math.floor(Date.now()/1000)
  const signature=createHash('sha1').update(`public_id=${publicId}&timestamp=${timestamp}${cloudSecret}`).digest('hex')
  const body=new URLSearchParams({public_id:publicId,api_key:cloudKey,timestamp:String(timestamp),signature})
  const response=await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/destroy`,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded'},body})
  const result=await response.json()
  if(!response.ok||!['ok','not found'].includes(result?.result))throw new Error(result?.error?.message||`Cloudinary could not delete this photo (HTTP ${response.status}).`)
}
function send(res, status, body, type='application/json; charset=utf-8') {
  res.writeHead(status, { 'Content-Type': type, 'X-Content-Type-Options':'nosniff', 'Cache-Control':'no-store' })
  res.end(typeof body === 'string' ? body : JSON.stringify(body))
}
function signedIn(req) {
  const token = /(?:^|; )kpc_admin=([^;]+)/.exec(req.headers.cookie || '')?.[1]
  return token && sessions.has(token)
}
function equalSecret(a,b) {
  const left=Buffer.from(a), right=Buffer.from(b)
  return left.length===right.length && timingSafeEqual(left,right)
}
const server=createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost')
  try {
    if(url.pathname==='/api/session' && req.method==='GET') return send(res,signedIn(req)?200:401,{signedIn:signedIn(req)})
    if(url.pathname==='/api/photos' && req.method==='GET') return send(res,200,(await readJson(indexFile)).filter(visible))
    if(url.pathname==='/api/login' && req.method==='POST') {
      let passwordConfigured=Boolean(password)
      if(!passwordConfigured)try { await fs.access(passwordFile);passwordConfigured=true } catch {}
      if(!passwordConfigured) return send(res,503,{error:'Set ADMIN_PASSWORD before starting the server.'})
      const chunks=[]; for await (const chunk of req) chunks.push(chunk)
      const body=JSON.parse(Buffer.concat(chunks).toString() || '{}')
      if(!await passwordMatches(String(body.password||''))) return send(res,401,{error:'Password did not match.'})
      const token=randomBytes(32).toString('hex'); sessions.add(token)
      res.setHeader('Set-Cookie',`kpc_admin=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=43200`)
      return send(res,200,{ok:true})
    }
    if(url.pathname==='/api/logout' && req.method==='POST') {
      const token=/(?:^|; )kpc_admin=([^;]+)/.exec(req.headers.cookie||'')?.[1]; if(token)sessions.delete(token)
      res.setHeader('Set-Cookie','kpc_admin=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0')
      return send(res,200,{ok:true})
    }
    if(url.pathname==='/api/admin/photos' && req.method==='GET') {
      if(!signedIn(req))return send(res,401,{error:'Sign in to manage photos.'})
      return send(res,200,await readJson(indexFile))
    }
    if(url.pathname==='/api/admin/trash' && req.method==='GET') {
      if(!signedIn(req))return send(res,401,{error:'Sign in to manage photos.'})
      return send(res,200,await readList(trashFile))
    }
    if(url.pathname==='/api/admin/activity' && req.method==='GET') {
      if(!signedIn(req))return send(res,401,{error:'Sign in to manage photos.'})
      return send(res,200,await readList(activityFile))
    }
    if(url.pathname==='/api/admin/usage' && req.method==='GET') {
      if(!signedIn(req))return send(res,401,{error:'Sign in to manage photos.'})
      try {
        if(!cloudName||!cloudKey||!cloudSecret)throw new Error('Cloudinary usage credentials are unavailable.')
        const response=await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/usage`,{headers:{authorization:`Basic ${Buffer.from(`${cloudKey}:${cloudSecret}`).toString('base64')}`}})
        const usage=await response.json()
        if(response.ok){
          const storageData=usage.storage
          const storage=Number((typeof storageData==='number'?storageData:storageData?.usage??storageData?.used)??usage.storage_bytes??0)
          const limit=Number((typeof storageData==='object'?storageData?.limit??storageData?.quota:null)??process.env.CLOUDINARY_STORAGE_LIMIT_BYTES??0)||null
          const creditsUsed=Number(usage.credits?.usage??0),creditsLimit=Number(usage.credits?.limit??0)||null
          return send(res,200,{source:'cloudinary',storage,limit,remaining:limit===null?null:Math.max(0,limit-storage),credits:{used:creditsUsed,limit:creditsLimit,remaining:creditsLimit===null?null:Math.max(0,creditsLimit-creditsUsed)},bandwidth:usage.bandwidth?.usage??null,resources:usage.resources??null,plan:usage.plan||null})
        }
      } catch {}
      const photos=await readList(indexFile),trash=await readList(trashFile)
      const storage=photos.concat(trash).reduce((sum,photo)=>sum+(Number(photo.bytes)||0),0)
      const limit=Number(process.env.CLOUDINARY_STORAGE_LIMIT_BYTES)||null
      return send(res,200,{source:'photo library estimate',storage,limit,remaining:limit===null?null:Math.max(0,limit-storage),bandwidth:null,resources:photos.length+trash.length,plan:null})
    }
    if(url.pathname==='/api/admin/password' && req.method==='PUT') {
      if(!signedIn(req))return send(res,401,{error:'Sign in to change the password.'})
      const chunks=[];for await(const chunk of req)chunks.push(chunk)
      const body=JSON.parse(Buffer.concat(chunks).toString()||'{}')
      if(!await passwordMatches(String(body.currentPassword||'')))return send(res,403,{error:'Current password did not match.'})
      const next=String(body.newPassword||'')
      if(next.length<10)return send(res,400,{error:'Choose a password with at least 10 characters.'})
      const salt=randomBytes(16).toString('hex')
      await writeJson(passwordFile,{salt,hash:scryptSync(next,salt,64).toString('hex'),updatedAt:new Date().toISOString()})
      password=undefined
      sessions.clear()
      res.setHeader('Set-Cookie','kpc_admin=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0')
      await logAction('Changed admin password')
      return send(res,200,{ok:true})
    }
    if(url.pathname==='/api/upload' && req.method==='POST') {
      if(!signedIn(req)) return send(res,401,{error:'Sign in to upload photos.'})
      if(!cloudName || !cloudKey || !cloudSecret)return send(res,503,{error:'Cloudinary is not configured on the server yet.'})
      const chunks=[];let size=0
      for await(const chunk of req){size+=chunk.length;if(size>60*1024*1024)return send(res,413,{error:'Keep each upload under 15 MB and the batch under 60 MB.'});chunks.push(chunk)}
      const form=await new Request('http://localhost/upload',{method:'POST',headers:{'content-type':req.headers['content-type']},body:Buffer.concat(chunks)}).formData()
      const photosToUpload=form.getAll('photo').filter(photo=>photo && typeof photo.arrayBuffer==='function')
      if(!photosToUpload.length)return send(res,400,{error:'Choose at least one photo.'})
      if(photosToUpload.length>20)return send(res,413,{error:'Upload up to 20 photos at a time.'})
      for(const photo of photosToUpload){
        if(!['image/jpeg','image/png','image/webp'].includes(photo.type))return send(res,415,{error:'Use JPG, PNG, or WebP photos.'})
        if(photo.size>15*1024*1024)return send(res,413,{error:'Each photo must be under 15 MB.'})
      }
      const names=form.getAll('name')
      const album=String(form.get('album')||'General').trim().slice(0,40)||'General'
      const publishValue=String(form.get('publishAt')||'').trim()
      const publishAt=publishValue&&Number.isFinite(Date.parse(publishValue))?new Date(publishValue).toISOString():null
      const photos=await readJson(indexFile)
      const added=[]
      for(let index=0;index<photosToUpload.length;index++){
        const photo=photosToUpload[index]
        const timestamp=Math.floor(Date.now()/1000)
        const folder='kids-play-centre'
        const signature=createHash('sha1').update(`folder=${folder}&timestamp=${timestamp}${cloudSecret}`).digest('hex')
        const cloudForm=new FormData()
        cloudForm.set('file',new Blob([await photo.arrayBuffer()],{type:photo.type}),photo.name||'school-photo')
        cloudForm.set('api_key',cloudKey);cloudForm.set('timestamp',String(timestamp));cloudForm.set('folder',folder);cloudForm.set('signature',signature)
        const cloudResponse=await fetch(`https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,{method:'POST',body:cloudForm})
        const cloudResult=await cloudResponse.json()
        if(!cloudResponse.ok)return send(res,502,{error:cloudResult.error?.message||'Cloud upload failed.'})
        const name=String(names[index]||names[0]||photo.name.replace(/\.[^.]+$/,'')||'School moment').slice(0,80)
        added.push({src:cloudResult.secure_url,publicId:cloudResult.public_id,name,album,publishAt,bytes:cloudResult.bytes||photo.size,format:cloudResult.format,createdAt:new Date().toISOString()})
      }
      photos.unshift(...added)
      await writeJson(indexFile,photos)
      await logAction('Uploaded photos',{count:added.length,names:added.map(photo=>photo.name)})
      return send(res,201,{added,photos})
    }
    if(url.pathname==='/api/photos/order' && req.method==='PUT'){
      if(!signedIn(req))return send(res,401,{error:'Sign in to manage photos.'})
      const chunks=[];for await(const chunk of req)chunks.push(chunk)
      const {publicIds=[]}=JSON.parse(Buffer.concat(chunks).toString()||'{}')
      const photos=JSON.parse(await fs.readFile(indexFile,'utf8'))
      if(!Array.isArray(publicIds)||publicIds.length!==photos.length||new Set(publicIds).size!==photos.length||publicIds.some(id=>!photos.some(photo=>photo.publicId===id)))return send(res,400,{error:'Photo order did not match the gallery.'})
      const ordered=publicIds.map(id=>photos.find(photo=>photo.publicId===id))
      await writeJson(indexFile,ordered)
      await logAction('Reordered carousel photos',{count:ordered.length})
      return send(res,200,ordered)
    }
    if(url.pathname==='/api/photos/bulk' && req.method==='POST') {
      if(!signedIn(req))return send(res,401,{error:'Sign in to manage photos.'})
      const chunks=[];for await(const chunk of req)chunks.push(chunk)
      const body=JSON.parse(Buffer.concat(chunks).toString()||'{}')
      if(!Array.isArray(body.publicIds)||!body.publicIds.length)return send(res,400,{error:'Select at least one photo.'})
      const photos=await readJson(indexFile),selected=photos.filter(photo=>body.publicIds.includes(photo.publicId))
      if(selected.length!==new Set(body.publicIds).size)return send(res,400,{error:'Some selected photos could not be found.'})
      if(body.action==='trash') {
        const trash=await readJson(trashFile),now=new Date().toISOString()
        for(const photo of selected)trash.unshift({...photo,trashedAt:now})
        await writeJson(indexFile,photos.filter(photo=>!body.publicIds.includes(photo.publicId)))
        await writeJson(trashFile,trash)
        await logAction('Moved photos to trash',{count:selected.length})
        return send(res,200,{ok:true,count:selected.length})
      }
      if(body.action==='album') {
        const album=String(body.album||'General').trim().slice(0,40)||'General'
        for(const photo of selected)photo.album=album
        await writeJson(indexFile,photos)
        await logAction('Changed photo album',{count:selected.length,album})
        return send(res,200,{ok:true,count:selected.length})
      }
      if(body.action==='top'||body.action==='bottom') {
        const chosen=photos.filter(photo=>body.publicIds.includes(photo.publicId))
        const rest=photos.filter(photo=>!body.publicIds.includes(photo.publicId))
        const ordered=body.action==='top'?[...chosen,...rest]:[...rest,...chosen]
        await writeJson(indexFile,ordered)
        await logAction(body.action==='top'?'Moved selected photos to top':'Moved selected photos to bottom',{count:selected.length})
        return send(res,200,{ok:true,count:selected.length})
      }
      return send(res,400,{error:'Choose a valid bulk action.'})
    }
    const restoreRoute=/^\/api\/trash\/(.+)\/restore$/.exec(url.pathname)
    if(restoreRoute&&req.method==='POST') {
      if(!signedIn(req))return send(res,401,{error:'Sign in to restore photos.'})
      const publicId=decodeURIComponent(restoreRoute[1]),trash=await readJson(trashFile),index=trash.findIndex(photo=>photo.publicId===publicId)
      if(index<0)return send(res,404,{error:'Photo not found in trash.'})
      const [photo]=trash.splice(index,1);delete photo.trashedAt
      const photos=await readJson(indexFile);photos.unshift(photo)
      await writeJson(trashFile,trash);await writeJson(indexFile,photos)
      await logAction('Restored photo',{name:photo.name})
      return send(res,200,{ok:true,photo})
    }
    const trashRoute=/^\/api\/trash\/(.+)$/.exec(url.pathname)
    if(trashRoute&&req.method==='DELETE') {
      if(!signedIn(req))return send(res,401,{error:'Sign in to manage trash.'})
      const publicId=decodeURIComponent(trashRoute[1]),trash=await readJson(trashFile),index=trash.findIndex(photo=>photo.publicId===publicId)
      if(index<0)return send(res,404,{error:'Photo not found in trash.'})
      try { await destroyCloudinary(publicId) } catch(error) { return send(res,502,{error:error.message||'Could not permanently delete photo.'}) }
      const [photo]=trash.splice(index,1);await writeJson(trashFile,trash)
      await logAction('Permanently deleted photo',{name:photo.name})
      return send(res,200,{ok:true})
    }
    const photoRoute=/^\/api\/photos\/(.+)$/.exec(url.pathname)
    if(photoRoute && ['PATCH','DELETE'].includes(req.method)){
      if(!signedIn(req))return send(res,401,{error:'Sign in to manage photos.'})
      const publicId=decodeURIComponent(photoRoute[1])
      const photos=JSON.parse(await fs.readFile(indexFile,'utf8'))
      const index=photos.findIndex(photo=>photo.publicId===publicId)
      if(index<0)return send(res,404,{error:'Photo not found.'})
      if(req.method==='PATCH'){
        const chunks=[];for await(const chunk of req)chunks.push(chunk)
        const body=JSON.parse(Buffer.concat(chunks).toString()||'{}')
        if(body.name!==undefined)photos[index].name=String(body.name||'School photo').trim().slice(0,80)||'School photo'
        if(body.album!==undefined)photos[index].album=String(body.album||'General').trim().slice(0,40)||'General'
        if(body.publishAt!==undefined)photos[index].publishAt=body.publishAt&&Number.isFinite(Date.parse(body.publishAt))?new Date(body.publishAt).toISOString():null
        await writeJson(indexFile,photos)
        await logAction('Updated photo details',{name:photos[index].name})
        return send(res,200,photos[index])
      }
      const trash=await readJson(trashFile),photo=photos.splice(index,1)[0]
      trash.unshift({...photo,trashedAt:new Date().toISOString()})
      await writeJson(indexFile,photos);await writeJson(trashFile,trash)
      await logAction('Moved photo to trash',{name:photo.name})
      return send(res,200,{ok:true,photos})
    }
    if(url.pathname==='/admin') return send(res,200,await fs.readFile(path.join(root,'admin.html'),'utf8'),'text/html; charset=utf-8')
    const relative=decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname)
    const file=path.resolve(root,'.'+relative)
    if(!file.startsWith(root+path.sep))return send(res,403,'Forbidden','text/plain')
    const stat=await fs.stat(file)
    if(!stat.isFile())return send(res,404,'Not found','text/plain')
    res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff'})
    createReadStream(file).pipe(res)
  } catch(error) { console.error(error); if(!res.headersSent)send(res,500,{error:'Server error.'}) }
})
server.listen(port,()=>console.log(`Kids Play Centre on http://localhost:${port}  |  Admin panel at /admin  |  Storage: ${database?'PostgreSQL':'local JSON files'}`))
