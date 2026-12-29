import { extractFacts } from "./extract";
import { type ModelClient } from "./extract";

type Memory={
    save(fact:string):void
}

export async function remember(message:string,memory:Memory,client:ModelClient){
    const facts=await extractFacts(message,client);
    for(const fact of facts){
        memory.save(fact);
    }
}