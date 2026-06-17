import { BridgeResoAdapter, ListingsProvider, MockAdapter } from "../index";

function env(key: string): string {
  return process.env[key] ?? "";
}

export function createListingsProvider(): ListingsProvider {
  const adapters = [];
  const bridgeToken = env("BRIDGE_SERVER_TOKEN");

  if (bridgeToken) {
    adapters.push(new BridgeResoAdapter());
  }

  adapters.push(new MockAdapter());
  return new ListingsProvider(adapters);
}
