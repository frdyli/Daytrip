const paths:Record<string,string>={
 gear:'M3 7h7M14 7h7M10 4v6M3 17h12M19 17h2M15 14v6',
 plus:'M12 4v16M4 12h16',minus:'M4 12h16',
 heart:'M12 20C10 18 3 14 3 9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 5-7 9-9 11Z',
 ground:'M12 2V22M2 12H22M5 5l14 14M5 19 19 5',
 moon:'M20.5 14.5A9 9 0 0 1 9.5 3.4a9.2 9.2 0 1 0 11 11.1Z',
 sun:'M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.6 1.6M17.4 17.4 19 19M5 19l1.6-1.6M17.4 6.6 19 5',
 music:'M4 10v4m4-8v12m4-15v18m4-13v8m4-6v4',
 mute:'M3 9h4l5-4v14l-5-4H3ZM16 10l5 5m0-5-5 5',
 open:'M6 18 18 6M6 6h12v12',
 today:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7.5 3v4m9-4v4M3 10h18M7 14h2m3 0h1m3 0h1m-10 3h2m3 0h1',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14M5 9l4 1m6 0 4-1',
 menu:'M3 8.5h18M3 15.5h18',close:'M5 5l14 14M19 5 5 19',
 move:'M12 2v20M2 12h20M9 5l3-3 3 3M5 9l-3 3 3 3M9 19l3 3 3-3M19 9l3 3-3 3',
 left:'M19 12H4m7-7-7 7 7 7',right:'M5 12h15m-7-7 7 7-7 7',down:'M6 9l6 6 6-6',
 center:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 1v5m0 12v5M1 12h5m12 0h5M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
 grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
 meals:'M4 3v6q0 2 3 2t3-2V3M7 3v18M19 21V3q-5 1-5 10h5',
 arrow:'M9 6l6 6-6 6',ok:'M4 12l5 5L20 6',
 sort:'M4 6h10m4 0h2M4 12h3m4 0h9M4 18h8m4 0h4M14 4v4m-5 2v4m5 2v4',
 droplet:'M12 2C8 8 5 11 5 15a7 7 0 1 0 14 0c0-4-3-7-7-13Z',
 face:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8.5 10v1m7-1v1M9 15q3 3 6 0',
 leaf:'M4 21l12-13M6 18C2 5 13 6 20 3q2 18-14 15Z',
 cloud:'M6 19h12a4 4 0 0 0 0-8 6.5 6.5 0 0 0-13-1 4.55 4.55 0 0 0 1 9Z',
 pencil:'M4 20l4-1L21 6l-3-3L5 16ZM15 6l3 3M4 20l4-1',
 timer:'M20 13a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM9 2h6m-3 0v3m0 4v5l3 2m3-9 2-2',
 home:'M3 11l9-8 9 8v9H3zM10 20v-6h4v6',
 star:'M12 2Q11 11 2 12Q11 13 12 22Q13 13 22 12Q13 11 12 2Z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 stack:'M12 3l10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5',
 flag:'M5 21V4c5-5 10 4 15 0v10c-5 4-10-5-15 0',
 disk:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0Zm-7 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 lab:'M8 7l-5 5 5 5m8-10 5 5-5 5m-5 2 2-14',
}
export function icon(name:string,size=20){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path')
 for(const [key,value] of Object.entries({width:size,height:size,viewBox:'0 0 24 24',stroke:'currentColor',fill:'none','stroke-width':1.65,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true}))svg.setAttribute(key,String(value))
 path.setAttribute('d',paths[name]??paths.star);svg.append(path);return svg
}
export const objectPath=(name:string)=>'./objects/'+name+'.webp'
