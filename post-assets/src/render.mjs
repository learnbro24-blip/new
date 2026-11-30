import satori from 'satori'
import {Resvg} from '@resvg/resvg-js'
import fs from 'fs'
const F=p=>fs.readFileSync('node_modules/@fontsource/'+p)
const fonts=[{name:'Bodoni',data:F('bodoni-moda/files/bodoni-moda-latin-500-normal.woff'),weight:500},
{name:'Inter',data:F('inter-tight/files/inter-tight-latin-400-normal.woff'),weight:400},
{name:'Mono',data:F('ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff'),weight:500}]
const C={paper:'#131312',ink:'#ECE9E3',muted:'#A29F98',hair:'#2B2A28',sig:'#E8632A'}
const h=(type,style,...children)=>({type,props:{style,children:children.flat()}})
// title: array of [text, accent?]
function card(s){
  const W=1080,H=1350
  const title=s.title.map(([x,a])=>h('span',{color:a?C.sig:C.ink,marginRight:22},x))
  const stats=s.stats.map(([v,l])=>h('div',{display:'flex',flexDirection:'column',width:(W-240)/s.stats.length-20,paddingTop:28,borderTop:`2px solid ${C.hair}`},
    h('div',{fontFamily:'Bodoni',fontSize:96,lineHeight:'104px',color:C.sig},v),
    h('div',{fontFamily:'Mono',fontSize:24,lineHeight:'32px',letterSpacing:2.4,color:C.muted,marginTop:16},l.toUpperCase())))
  return h('div',{width:W,height:H,display:'flex',flexDirection:'column',boxSizing:'border-box',padding:'110px 120px',background:C.paper,color:C.ink,fontFamily:'Inter',position:'relative'},
    h('div',{display:'flex',width:840,justifyContent:'space-between',paddingBottom:28,borderBottom:`2px solid ${C.hair}`,fontFamily:'Mono',fontSize:28,letterSpacing:2.8,color:C.muted},h('span',{},s.rubric.toUpperCase()),h('span',{},s.month.toUpperCase())),
    h('div',{display:'flex',flexWrap:'wrap',fontFamily:'Bodoni',fontSize:s.size||104,lineHeight:1.08,marginTop:90,width:840},...title),
    h('div',{display:'flex',justifyContent:'space-between',marginTop:'auto',marginBottom:200,width:840},...stats),
    h('div',{position:'absolute',left:120,width:840,bottom:100,display:'flex',justifyContent:'space-between',alignItems:'flex-end'},
      h('span',{fontFamily:'Bodoni',fontSize:44,color:C.ink,flexShrink:0,whiteSpace:'nowrap'},'Alex Shabratko.'),
      h('span',{fontFamily:'Mono',fontSize:20,letterSpacing:2,color:C.muted,textAlign:'right',maxWidth:440},('Source: '+s.source).toUpperCase())))
}
const specs=JSON.parse(fs.readFileSync('src/specs.json','utf8'))
fs.mkdirSync('public',{recursive:true})
for(const s of specs){
  const svg=await satori(card(s),{width:1080,height:1350,fonts})
  fs.writeFileSync(`public/${s.file}.png`,new Resvg(svg).render().asPng())
  console.log('ok',s.file)
}
fs.writeFileSync('public/index.html','<!doctype html><title>assets</title>')
