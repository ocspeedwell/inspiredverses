import { ImageResponse } from 'next/og';
export const dynamic='force-static';
export function GET() {
 return new ImageResponse(
  <div style={{display:'flex',width:'100%',height:'100%',flexDirection:'column',justifyContent:'center',padding:76,background:'#153b40',color:'#f5efdc',border:'18px solid #d8ae62'}}>
   <div style={{display:'flex',fontSize:24,letterSpacing:4,color:'#e6c487',marginBottom:32}}>INSPIRED VERSES INTERNATIONAL</div>
   <div style={{display:'flex',fontSize:68,fontWeight:700,lineHeight:1.12,maxWidth:980}}>Let your faith become someone's hope.</div>
   <div style={{display:'flex',width:112,height:5,background:'#d8ae62',marginTop:35,marginBottom:25}}/>
   <div style={{display:'flex',fontSize:30}}>Daily devotionals. Christian outreach. Compassion in action.</div>
   <div style={{display:'flex',fontSize:24,marginTop:25,color:'#e6c487'}}>inspiredverses.com</div>
  </div>,{width:1200,height:630}
 );
}
