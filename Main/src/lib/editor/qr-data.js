export function qrURL(input){
 if(typeof input!=='string'||input.length>1024)throw Error('Enter a website address up to 1,024 characters.');
 let url;try{url=new URL(input.trim());}catch{throw Error('Enter a full website address, such as https://example.com.');}
 if(!['http:','https:'].includes(url.protocol)||url.username||url.password||url.href.length>1024)throw Error('Use an http or https address without a username or password.');
 return url.href;
}
