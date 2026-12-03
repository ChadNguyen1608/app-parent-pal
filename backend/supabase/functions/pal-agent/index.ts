// Agent Pal (pal-agent). Xem handler.ts. Chỉ cổng pal-chat gọi, bằng chữ ký HMAC (verify_jwt = false).
import { handleAgent, newState } from './handler.ts';
import { realResponder } from './orchestrator.ts';

const state = newState();
const responder = realResponder();
Deno.serve((req) => handleAgent(req, (k) => Deno.env.get(k), state, responder));
