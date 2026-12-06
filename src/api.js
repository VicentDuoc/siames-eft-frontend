export async function api(path,{method='GET',body,token}={}){
  let response;
  try { response=await fetch(`/api/v1${path}`,{method,headers:{...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:`Bearer ${token}`}:{})},credentials:'same-origin',body:body?JSON.stringify(body):undefined}); }
  catch {throw new Error('No hay conexión con el servidor. Verifica la API y Nginx.');}
  if(response.status===204)return null;
  const contentType=response.headers.get('content-type')||'';
  const data=contentType.includes('application/json')?await response.json():await response.text();
  if(!response.ok){const details=typeof data==='object'?(data.error||data.message):data;throw new Error(details||`Error HTTP ${response.status}`);}
  return data;
}
