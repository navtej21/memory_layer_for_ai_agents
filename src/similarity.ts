
export function similarity(a:number[],b:number[]){
    let dot=0;
    let lengthA=0;
    let lengthB=0;
    for(let i=0;i<a.length;i++){
        dot+=a[i]*b[i];
        lengthA+=a[i]*a[i];
        lengthB+=b[i]*b[i];
    }
    return dot/Math.sqrt(lengthA*lengthB);
}