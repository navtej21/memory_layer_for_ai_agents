export const fakeClient = {
  messages: {
    create: async (params: any) => {
      console.log("The model received:", params.messages[0].content);
      return {
        content: [{ type: "text", text: '{"facts":["Is vegetarian","Lives in Pune"]}' }],
      };
    },
  },
} as any;