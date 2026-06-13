import{c as s,k as p,a7 as y,j as e,a as x,v as u}from"./index-DZAoG0dg.js";/**
 * @license lucide-react v0.462.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const g=s("Car",[["path",{d:"M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2",key:"5owen"}],["circle",{cx:"7",cy:"17",r:"2",key:"u2ysq9"}],["path",{d:"M9 17h6",key:"r8uit2"}],["circle",{cx:"17",cy:"17",r:"2",key:"axvx0g"}]]);/**
 * @license lucide-react v0.462.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const f=s("Ellipsis",[["circle",{cx:"12",cy:"12",r:"1",key:"41hilf"}],["circle",{cx:"19",cy:"12",r:"1",key:"1wjl8i"}],["circle",{cx:"5",cy:"12",r:"1",key:"1pcz8c"}]]);/**
 * @license lucide-react v0.462.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const v=s("Film",[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",key:"afitv7"}],["path",{d:"M7 3v18",key:"bbkbws"}],["path",{d:"M3 7.5h4",key:"zfgn84"}],["path",{d:"M3 12h18",key:"1i2n21"}],["path",{d:"M3 16.5h4",key:"1230mu"}],["path",{d:"M17 3v18",key:"in4fa5"}],["path",{d:"M17 7.5h4",key:"myr1c1"}],["path",{d:"M17 16.5h4",key:"go4c1d"}]]);/**
 * @license lucide-react v0.462.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const k=s("Plane",[["path",{d:"M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z",key:"1v9wt8"}]]);/**
 * @license lucide-react v0.462.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const j=s("ShoppingBag",[["path",{d:"M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z",key:"hou9p0"}],["path",{d:"M3 6h18",key:"d0wm0j"}],["path",{d:"M16 10a4 4 0 0 1-8 0",key:"1ltviw"}]]);/**
 * @license lucide-react v0.462.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const M=s("Utensils",[["path",{d:"M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2",key:"cjf0a3"}],["path",{d:"M7 2v20",key:"1473qp"}],["path",{d:"M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7",key:"j28e5"}]]);/**
 * @license lucide-react v0.462.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const N=s("Zap",[["path",{d:"M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z",key:"1xq2db"}]]),b={food:M,transport:g,utilities:N,entertainment:v,shopping:j,rent:y,travel:k,other:f},w={food:"bg-orange-100 text-orange-600",transport:"bg-blue-100 text-blue-600",utilities:"bg-yellow-100 text-yellow-600",entertainment:"bg-purple-100 text-purple-600",shopping:"bg-pink-100 text-pink-600",rent:"bg-green-100 text-green-600",travel:"bg-cyan-100 text-cyan-600",other:"bg-gray-100 text-gray-600"};function A({expense:t,currentUserId:r}){const o=p(),i=b[t.category],c=w[t.category],n=t.paidBy.id===r,l=t.splits.find(d=>d.userId===r),h=(l==null?void 0:l.amount)||0,a=n?t.amount-h:-h,m=d=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",minimumFractionDigits:2}).format(Math.abs(d));return e.jsxs("div",{className:"expense-card flex items-center gap-4 hover-lift cursor-pointer",onClick:()=>o(`/expenses/${t.id}`),children:[e.jsx("div",{className:x("w-12 h-12 rounded-xl flex items-center justify-center",c),children:e.jsx(i,{className:"h-6 w-6"})}),e.jsxs("div",{className:"flex-1 min-w-0",children:[e.jsx("p",{className:"font-medium text-foreground truncate",children:t.description}),e.jsxs("p",{className:"text-sm text-muted-foreground",children:[n?"You paid":`${t.paidBy.name} paid`," ",m(t.amount)]})]}),e.jsxs("div",{className:"text-right",children:[e.jsx("p",{className:x("font-semibold",a>0?"text-owed":a<0?"text-owe":"text-muted-foreground"),children:a===0?"Settled":e.jsxs(e.Fragment,{children:[a<0&&"-",m(a)]})}),e.jsx("p",{className:"text-xs text-muted-foreground",children:a>0?"you lent":a<0?"you borrowed":""})]}),e.jsx("div",{className:"text-xs text-muted-foreground",children:u(t.createdAt,"MMM d")})]})}function E({expenses:t,currentUserId:r,title:o="Recent Expenses"}){const i=[...t].sort((c,n)=>n.createdAt.getTime()-c.createdAt.getTime());return e.jsxs("div",{className:"space-y-6",children:[e.jsxs("div",{className:"animate-fade-in",children:[e.jsx("h3",{className:"font-bold text-foreground text-xl",children:o}),e.jsx("p",{className:"text-xs text-muted-foreground mt-1",children:"Manage your recent transactions"})]}),e.jsxs("div",{className:"space-y-3",children:[i.map((c,n)=>e.jsx("div",{className:"animate-slide-up",style:{animationDelay:`${n*75}ms`},children:e.jsx(A,{expense:c,currentUserId:r})},c.id)),i.length===0&&e.jsx("div",{className:"text-center py-12",children:e.jsx("p",{className:"text-muted-foreground",children:"No expenses yet. Add one to get started!"})})]})]})}export{E};
