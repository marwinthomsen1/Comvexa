import {StudioIcon} from '@/components/ui/studio-icon';
import '../video/media-tools.css';
import './library-hero.css';

const panels={
 Text:{icon:'type',kicker:'GIVE YOUR IDEAS A VOICE',title:'Find your',accent:'words.',description:'From a bold headline to the smallest detail. Make every word feel like you.',art:'Aa'},
 Photos:{icon:'image',kicker:'SEE YOUR NEXT GREAT IDEA',title:'Picture',accent:'more.',description:'Discover a fresh perspective. Find a photo, make it yours, and tell your story.',art:'photo'},
 Elements:{icon:'shapes',kicker:'A LITTLE DETAIL. A BIG DIFFERENCE.',title:'Make it',accent:'yours.',description:'Shapes, stickers, and unexpected touches. All the pieces for your next idea.',art:'shapes'},
 Uploads:{icon:'upload',kicker:'BRING YOUR WORLD INTO THE MIX',title:'Start with',accent:'you.',description:'Your photos, music, and video. Bring them together in one creative space.',art:'upload'},
 Layers:{icon:'layers',kicker:'EVERY DETAIL IN ITS PLACE',title:'Bring it',accent:'together.',description:'Find, select, and arrange your design. A little order makes room for more ideas.',art:'layers'},
 Templates:{icon:'grid',kicker:'YOUR NEXT IDEA STARTS HERE',title:'Skip the',accent:'blank page.',description:'Find a starting point you love. Change the words, colors, and details to make it yours.',art:'templates'},
};
export function hasLibraryHero(tab){return Boolean(panels[tab]);}
export default function LibraryHero({tab}){
 const panel=panels[tab];if(!panel)return null;
 return <div className="media-panel-hero library-panel-hero">
  <span className="media-kicker"><StudioIcon name={panel.icon} size={13}/>{panel.kicker}</span>
  <div className={`media-hero-visual library-hero-art art-${panel.art}`} aria-hidden="true">
   {panel.art==='Aa'?<span className="hero-lettering">A<em>a</em><i/></span>:<div className="hero-art-composition"><i/><i/><i/>{panel.art==='upload'&&<StudioIcon name="upload" size={30}/>}</div>}
  </div>
  <h3>{panel.title}<br/><em>{panel.accent}</em></h3>
  <p>{panel.description}</p>
 </div>;
}
