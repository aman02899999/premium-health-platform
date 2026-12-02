import {beforeEach,describe,expect,it,vi} from "vitest";
import type {OrderKind,KnownOrder} from "./webhook-event";
import type {RazorpayPayment} from "./razorpay";
const mocks=vi.hoisted(()=>({find:vi.fn(),payments:vi.fn()}));
vi.mock("server-only",()=>({}));
vi.mock("./ledger",()=>({findOrder:mocks.find}));
vi.mock("./razorpay",()=>({fetchOrderPayments:mocks.payments}));
import {checkoutCapture} from "./checkout-capture";
const kinds:OrderKind[]=["membership","diet","shop","request","library"];
const orderId="order_test123456",paymentId="pay_test123456";
const payment:RazorpayPayment={id:paymentId,order_id:orderId,status:"captured",amount:150000,currency:"INR",amount_refunded:0};
describe("shared checkout capture",()=>{
 beforeEach(()=>{vi.resetAllMocks();mocks.payments.mockResolvedValue([payment]);});
 for(const kind of kinds){
  const known:KnownOrder={kind,amountPaise:150000,status:"created",paymentId:null};
  it(kind+" accepts matching captured payment",async()=>{mocks.find.mockResolvedValue(known);expect(await checkoutCapture(kind,orderId,paymentId)).toEqual({ok:true});});
  it(kind+" rejects uncaptured or mismatched transactions",async()=>{
   mocks.find.mockResolvedValue(known);
   for(const patch of [{status:"authorized"},{status:"failed"},{amount:100},{currency:"USD"},{order_id:"order_other123"},{id:"pay_other123"},{amount_refunded:150000}]){
    mocks.payments.mockResolvedValue([{...payment,...patch}]);
    expect(await checkoutCapture(kind,orderId,paymentId)).toMatchObject({ok:false,status:409});
   }
  });
  it(kind+" rejects conflicting payment identity",async()=>{mocks.find.mockResolvedValue({...known,status:"paid",paymentId:"pay_other123"});expect(await checkoutCapture(kind,orderId,paymentId)).toMatchObject({ok:false,status:409});expect(mocks.payments).not.toHaveBeenCalled();});
 }
 it("rejects absent and wrong-product orders without provider calls",async()=>{mocks.find.mockResolvedValueOnce(null).mockResolvedValueOnce({kind:"shop",amountPaise:150000,status:"created",paymentId:null});for(let i=0;i<2;i++)expect(await checkoutCapture("membership",orderId,paymentId)).toMatchObject({ok:false,status:404});expect(mocks.payments).not.toHaveBeenCalled();});
 it("propagates provider outage rather than authorizing fulfillment",async()=>{mocks.find.mockResolvedValue({kind:"membership",amountPaise:150000,status:"created",paymentId:null});mocks.payments.mockRejectedValue(new Error("offline"));await expect(checkoutCapture("membership",orderId,paymentId)).rejects.toThrow("offline");});
});
