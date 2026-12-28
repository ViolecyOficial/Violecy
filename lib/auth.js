const crypto=require('crypto');
const COOKIE='violecy_admin';
function secret(){const s=process.env.SESSION_SECRET;if(!s||s.length<32)throw new Error('SESSION_SECRET ausente ou muito curto.');return s;}
function sign(value){return crypto.createHmac('sha256',secret()).update(value).digest('base64url');}
function issue(email){const payload=Buffer.from(JSON.stringify({email,exp:Date.now()+8*60*60*1000,nonce:crypto.randomBytes(16).toString('hex')})).toString('base64url');return `${payload}.${sign(payload)}`;}
function valid(req){try{const raw=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1);if(!raw)return null;const [payload,sig]=raw.split('.');if(!payload||!sig||!crypto.timingSafeEqual(Buffer.from(sig),Buffer.from(sign(payload))))return null;const data=JSON.parse(Buffer.from(payload,'base64url').toString());if(!data.exp||data.exp<Date.now()||data.email!==process.env.ADMIN_EMAIL)return null;return data;}catch{return null;}}
function setCookie(res,token){res.setHeader('Set-Cookie',`${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=28800`);}
function clearCookie(res){res.setHeader('Set-Cookie',`${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`);}
function sameOrigin(req){const origin=req.headers.origin;if(!origin)return false;try{return new URL(origin).host===req.headers.host;}catch{return false;}}
function requireAdmin(req,res){if(!valid(req)){res.status(401).json({error:'Sessão expirada. Entre novamente.'});return false;}return true;}
module.exports={issue,valid,setCookie,clearCookie,sameOrigin,requireAdmin};
