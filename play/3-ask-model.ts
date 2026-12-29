import { askModel } from "../src/extract";
import { fakeClient } from "./fake";

const reply = await askModel("I love cricket", fakeClient);
console.log(reply);