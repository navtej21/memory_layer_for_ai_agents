import { extractFacts } from "./extract";
import { type ModelClient } from "./extract";

type Memory={
    save(fact:string):void | Promise<void>
}


export async function remember(message:string,memory:Memory,client:ModelClient){
    const facts=await extractFacts(message,client);
    for(const fact of facts){
        await memory.save(fact);
    }
}

