import {z} from 'zod';
export const sizes={'1:1':[1080,1080],'4:5':[1080,1350],'9:16':[1080,1920]} as const;
export const schema=z.object({version:z.literal(1),id:z.string().uuid(),name:z.string().trim().min(1).max(50),ratio:z.enum(['1:1','4:5','9:16']),image:z.string().max(20*1024*1024).refine(s=>s===''||/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(s)),fit:z.enum(['cover','contain']),text:z.string().max(1000),size:z.number().int().min(12).max(200),color:z.string().regex(/^#[0-9a-fA-F]{6}$/),x:z.number().min(0).max(100),y:z.number().min(0).max(100)}).strict();
export type Design=z.infer<typeof schema>;
export const fresh=():Design=>({version:1,id:crypto.randomUUID(),name:'새 템플릿',ratio:'1:1',image:'',fit:'cover',text:'오늘도 한 걸음',size:64,color:'#ffffff',x:50,y:80});
export function loadImage(src:string):Promise<HTMLImageElement>{return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(new Error('이미지를 해석할 수 없습니다.'));img.src=src;});}
export async function sanitize(file:Blob){
 if(file.size>10*1024*1024)throw Error('이미지는 최대 10MB입니다.');
 const a=new Uint8Array(await file.arrayBuffer());
 const png=[137,80,78,71,13,10,26,10].every((v,i)=>a[i]===v),jpg=a[0]===255&&a[1]===216&&a[2]===255;
 if(!((png&&file.type==='image/png')||(jpg&&file.type==='image/jpeg')))throw Error('PNG 또는 JPEG 형식만 지원합니다.');
 if(file instanceof File&&!(/\.(png|jpe?g)$/i.test(file.name)))throw Error('지원하지 않는 확장자입니다.');
 const url=URL.createObjectURL(file);
 try{const img=await loadImage(url);if(!img.width||!img.height||img.width*img.height>20000000)throw Error('이미지 해상도 제한을 초과했습니다.');
 const c=document.createElement('canvas');const scale=Math.min(1,1920/Math.max(img.width,img.height));c.width=Math.max(1,Math.round(img.width*scale));c.height=Math.max(1,Math.round(img.height*scale));c.getContext('2d')!.drawImage(img,0,0,c.width,c.height);return c.toDataURL('image/png');
 }finally{URL.revokeObjectURL(url);}
}
export function wrap(ctx:CanvasRenderingContext2D,text:string,width:number){
 const lines:string[]=[];const segmenter=new Intl.Segmenter('ko',{granularity:'grapheme'});
 for(const paragraph of text.split('\n')){let line='';for(const {segment} of segmenter.segment(paragraph)){if(line&&ctx.measureText(line+segment).width>width){lines.push(line);line=segment;}else line+=segment;}lines.push(line);}return lines;
}
export async function render(c:HTMLCanvasElement,d:Design){
 await document.fonts.ready;const img=d.image?await loadImage(d.image):null;
 const [w,h]=sizes[d.ratio];c.width=w;c.height=h;const ctx=c.getContext('2d')!;
 if(img){const s=(d.fit==='cover'?Math.max:Math.min)(w/img.width,h/img.height);ctx.drawImage(img,(w-img.width*s)/2,(h-img.height*s)/2,img.width*s,img.height*s);}
 else{const g=ctx.createLinearGradient(0,0,w,h);g.addColorStop(0,'#9ab4c7');g.addColorStop(1,'#344c67');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);ctx.fillStyle='#f3d6a0';ctx.beginPath();ctx.arc(w*.77,h*.23,w*.11,0,Math.PI*2);ctx.fill();ctx.fillStyle='#526e82';ctx.beginPath();ctx.moveTo(0,h*.67);ctx.lineTo(w*.32,h*.31);ctx.lineTo(w*.65,h*.72);ctx.lineTo(w*.84,h*.45);ctx.lineTo(w,h*.64);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.fill();}
 if(!d.text)return;
 let size=d.size,lines:string[]=[];const font=()=>ctx.font='700 '+size+'px "Malgun Gothic", "Apple SD Gothic Neo", sans-serif, "Apple Color Emoji", "Segoe UI Emoji"';
 do{font();lines=wrap(ctx,d.text,w*.9);if(lines.length*size*1.3<=h*.9||size<=8)break;size--;}while(true);
 const lineHeight=size*1.3, block=lines.length*lineHeight;
 if(block>h*.9)throw Error('문구가 너무 길어 화면에 배치할 수 없습니다.');
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=d.color;
 const maxWidth=Math.max(...lines.map(l=>ctx.measureText(l).width),0);
 const x=Math.max(maxWidth/2+8,Math.min(w-maxWidth/2-8,w*d.x/100));
 const y=Math.max(block/2+8,Math.min(h-block/2-8,h*d.y/100));
 lines.forEach((l,i)=>ctx.fillText(l,x,y-block/2+lineHeight*(i+.5)));
}
export async function parseImport(file:File):Promise<Design>{
 if(file.size>20*1024*1024)throw Error('JSON 파일 크기 제한 초과');
 let raw;try{raw=JSON.parse(await file.text());}catch{throw Error('JSON 구문 오류: 기존 템플릿을 유지합니다.');}
 const parsed=schema.safeParse(raw);if(!parsed.success)throw Error('필수 항목 누락 또는 잘못된 데이터입니다.');
 const d=parsed.data;if(d.image){const b=await (await fetch(d.image)).blob();d.image=await sanitize(b);}return d;
}
export async function db(){return new Promise<IDBDatabase>((resolve,reject)=>{const r=indexedDB.open('framecraft',1);r.onupgradeneeded=()=>r.result.createObjectStore('templates',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}
export async function store(action:'list'|'put'|'delete',value?:Design|string):Promise<Design[]>{
 const database=await db();try{return await new Promise((resolve,reject)=>{const tx=database.transaction('templates',action==='list'?'readonly':'readwrite'),s=tx.objectStore('templates');if(action==='put')s.put(value);if(action==='delete')s.delete(value as string);const req=s.getAll();tx.oncomplete=()=>resolve(req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}finally{database.close();}
}
export function download(blob:Blob,name:string){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
