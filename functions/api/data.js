const json=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
export async function onRequestGet({env}){
  if(!env.DATA) return json({error:'KV belum dipasang'},500);
  return json(await env.DATA.get('suara','json')||{partai:[],caleg:[]});
}
export async function onRequestPost({request,env}){
  if(!env.DATA||!env.ADMIN_PASSWORD) return json({error:'Pengaturan Cloudflare belum lengkap'},500);
  if(request.headers.get('x-pass')!==env.ADMIN_PASSWORD) return json({error:'Password salah'},401);
  const b=await request.json();
  if(b.cek) return json({ok:true});
  if(!Array.isArray(b.partai)||!Array.isArray(b.caleg)) return json({error:'Data tidak valid'},400);
  await env.DATA.put('suara',JSON.stringify({partai:b.partai,caleg:b.caleg,update:new Date().toISOString()}));
  return json({ok:true});
}
