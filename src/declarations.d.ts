declare module "node-fetch" {
  interface RequestInit {
    headers?: { [key: string]: string };
  }
  
  interface Response {
    json(): Promise<any>;
    text(): Promise<string>;
  }
  
  function fetch(url: string, init?: RequestInit): Promise<Response>;
  export = fetch;
}

declare module "@kamkam1_0/ms" {
  function ms(value: number): string;
  export = ms;
}
