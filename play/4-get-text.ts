import { getText } from "../src/extract";

const reply = {
  content: [
    { type: "thinking", thinking: "Let me look for facts..." },
    { type: "text", text: '{"facts":["Loves cricket"]}' },
  ],
} as any;



console.log(getText(reply));
