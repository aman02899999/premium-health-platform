import "server-only";
import {findOrder} from "./ledger";
import {fetchOrderPayments} from "./razorpay";
import {captureProblem,isDoublePayment,type OrderKind} from "./webhook-event";

export async function checkoutCapture(kind:OrderKind,orderId:string,paymentId:string):Promise<{ok:true}|{ok:false;status:404|409;error:string}>{
 const order=await findOrder(orderId);
 if(!order||order.kind!==kind)return {ok:false,status:404,error:"Order not found."};
 if(isDoublePayment(order,paymentId))return {ok:false,status:409,error:"Another payment is already recorded. Contact support."};
 const payment=(await fetchOrderPayments(orderId)).find(p=>p.id===paymentId&&p.order_id===orderId);
 if(!payment||payment.status!=="captured")return {ok:false,status:409,error:"Payment capture is not confirmed yet. Check your payment status or contact support."};
 if(captureProblem(order,{paymentId,amountPaise:payment.amount,currency:payment.currency})||(payment.amount_refunded??0)>=order.amountPaise)return {ok:false,status:409,error:"Payment details do not match an eligible purchase. Contact support."};
 return {ok:true};
}
