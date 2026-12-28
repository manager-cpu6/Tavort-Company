import {build} from 'esbuild'
await build({stdin:{contents:`import {put} from '@vercel/blob/client'
window.uploadApk=(path,file,token,onUploadProgress)=>put(path,file,{access:'private',token,contentType:'application/vnd.android.package-archive',multipart:file.size>8388608,onUploadProgress})`,resolveDir:process.cwd()},bundle:true,platform:'browser',format:'iife',outfile:'dist/upload.js',minify:true,define:{'process.env.NODE_ENV':'"production"'}})
