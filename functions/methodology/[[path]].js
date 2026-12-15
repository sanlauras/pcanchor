// 消した旧ページ /methodology と、その下の全部に 410 を返す。中身と理由は cloudflare/gone.js
import { gone } from '../../cloudflare/gone.js';

export const onRequest = () => gone();
