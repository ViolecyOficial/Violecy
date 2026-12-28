const {readJson}=require('../lib/github');
module.exports=async(req,res)=>{res.setHeader('Cache-Control','public, s-maxage=30, stale-while-revalidate=60');if(req.method!=='GET')return res.status(405).json({error:'Método não permitido.'});try{return res.status(200).json(await readJson('content/site-content.json',{texts:{},images:{}}));}catch(e){return res.status(200).json({texts:{},images:{}});}};
