"use strict";(()=>{var e={};e.id=355,e.ids=[355],e.modules={2934:e=>{e.exports=require("next/dist/client/components/action-async-storage.external.js")},4580:e=>{e.exports=require("next/dist/client/components/request-async-storage.external.js")},5869:e=>{e.exports=require("next/dist/client/components/static-generation-async-storage.external.js")},399:e=>{e.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},517:e=>{e.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},852:e=>{e.exports=require("async_hooks")},6113:e=>{e.exports=require("crypto")},4492:e=>{e.exports=require("node:stream")},2781:e=>{e.exports=require("stream")},3837:e=>{e.exports=require("util")},2266:(e,r,t)=>{t.r(r),t.d(r,{originalPathname:()=>_,patchFetch:()=>x,requestAsyncStorage:()=>f,routeModule:()=>p,serverHooks:()=>g,staticGenerationAsyncStorage:()=>m});var i={};t.r(i),t.d(i,{GET:()=>u,POST:()=>c});var a=t(9303),n=t(8716),o=t(670),s=t(5655),d=t(8390),l=t(7070);async function u(e){let r=await (0,s.l)(),{data:{user:t}}=await r.auth.getUser();if(!t)return l.NextResponse.json({error:"Unauthorized"},{status:401});let{data:i}=await r.from("profiles").select("firm_id, role").eq("id",t.id).single();if(!i?.firm_id||"broker"!==i.role)return l.NextResponse.json({error:"Forbidden"},{status:403});let{searchParams:a}=new URL(e.url),n=a.get("deal_id");if(!n)return l.NextResponse.json({error:"deal_id required"},{status:400});let{data:o}=await r.from("deals").select("id").eq("id",n).eq("firm_id",i.firm_id).single();if(!o)return l.NextResponse.json({error:"Deal not found"},{status:404});try{let e=await (0,d.oG)(n);return l.NextResponse.json(e)}catch(e){return console.error("GET /api/nudges error:",e),l.NextResponse.json({error:"Failed to fetch nudges"},{status:500})}}async function c(e){let r=await (0,s.l)(),{data:{user:t}}=await r.auth.getUser();if(!t)return l.NextResponse.json({error:"Unauthorized"},{status:401});let{data:i}=await r.from("profiles").select("firm_id, role").eq("id",t.id).single();if(!i?.firm_id||"broker"!==i.role)return l.NextResponse.json({error:"Forbidden"},{status:403});try{let{deal_id:a,target:n,subject:o,body:s,channel:u}=await e.json();if(!a||!n||!o||!s)return l.NextResponse.json({error:"deal_id, target, subject, body required"},{status:400});let{data:c}=await r.from("deals").select("id").eq("id",a).eq("firm_id",i.firm_id).single();if(!c)return l.NextResponse.json({error:"Deal not found"},{status:404});let p=await (0,d.ZL)(a,t.id,n,o,s,u||"email");return l.NextResponse.json(p,{status:201})}catch(e){return console.error("POST /api/nudges error:",e),l.NextResponse.json({error:"Failed to send nudge"},{status:500})}}let p=new a.AppRouteRouteModule({definition:{kind:n.x.APP_ROUTE,page:"/api/nudges/route",pathname:"/api/nudges",filename:"route",bundlePath:"app/api/nudges/route"},resolvedPagePath:"C:\\Users\\profe\\Downloads\\OS\\JOB SEARCH\\double-loop-tracker\\apps\\web\\src\\app\\api\\nudges\\route.ts",nextConfigOutput:"standalone",userland:i}),{requestAsyncStorage:f,staticGenerationAsyncStorage:m,serverHooks:g}=p,_="/api/nudges/route";function x(){return(0,o.patchFetch)({serverHooks:g,staticGenerationAsyncStorage:m})}},8390:(e,r,t)=>{t.d(r,{E3:()=>f,ZL:()=>p,oG:()=>l});var i=t(5655),a=t(6495),n=t(6619);let o=null;function s(){return!o&&process.env.RESEND_API_KEY&&(o=new a.R(process.env.RESEND_API_KEY)),o}let d=null;async function l(e){let r=await (0,i.l)(),{data:t,error:a}=await r.from("nudges").select(`
      *,
      sender:profiles!nudges_sent_by_fkey (id, full_name, email)
    `).eq("deal_id",e).order("sent_at",{ascending:!1});if(a)throw a;return t}async function u(e,r,t,i,a,n){if(!s())return console.warn("RESEND_API_KEY not configured, skipping email send"),{success:!1,error:"Email service not configured"};try{let o=`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
        </head>
        <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 30px; border-radius: 12px 12px 0 0;">
            <h1 style="color: white; margin: 0; font-size: 24px;">Double-Loop Tracker</h1>
            <p style="color: #bfdbfe; margin: 8px 0 0; font-size: 14px;">Deal: ${c(a)}</p>
          </div>
          <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 12px 12px; border: 1px solid #e5e7eb; border-top: none;">
            <div style="white-space: pre-wrap; font-size: 15px;">${c(i)}</div>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;">
            <div style="text-align: center; margin-top: 24px;">
              <a href="${c(n)}" style="display: inline-block; background: #1e40af; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 500;">
                View Deal in Portal
              </a>
            </div>
            <p style="font-size: 12px; color: #9ca3af; text-align: center; margin-top: 24px;">
              This email was sent from Double-Loop Tracker. If you didn't expect this, please ignore.
            </p>
          </div>
        </body>
      </html>
    `,d=s();if(!d)return{success:!1,error:"Email service not configured"};let{data:l,error:u}=await d.emails.send({from:"Double-Loop Tracker <noreply@doubleloop.example.com>",to:[r],subject:t,html:o,tags:[{name:"nudge_id",value:e},{name:"deal_reference",value:a}]});if(u)return console.error("Resend error:",u),{success:!1,error:u.message};return{success:!0,emailId:l?.id}}catch(e){return console.error("Email send failed:",e),{success:!1,error:e instanceof Error?e.message:"Unknown error"}}}function c(e){return e.replace(/&/g,"&").replace(/</g,"<").replace(/>/g,">").replace(/"/g,'"').replace(/'/g,"&#039;")}async function p(e,r,t,a,n,o="email"){let s=await (0,i.l)(),{data:d}=await s.from("deals").select(`
      reference,
      firm_id,
      client:profiles!deals_client_id_fkey (id, email, full_name),
      underwriter:profiles!deals_underwriter_id_fkey (id, email, full_name)
    `).eq("id",e).single();if(!d)throw Error("Deal not found");let l=Array.isArray(d.client)?d.client[0]:d.client,c=Array.isArray(d.underwriter)?d.underwriter[0]:d.underwriter,p="client"===t?l:c;if(!p?.email)throw Error(`${t} email not found for this deal`);let{data:f,error:m}=await s.from("nudges").insert({deal_id:e,sent_by:r,target:t,channel:o,subject:a,body:n,sent_at:new Date().toISOString()}).select().single();if(m)throw m;if("email"===o&&p.email){let r=`${process.env.NEXT_PUBLIC_APP_URL||"http://localhost:3000"}/portal?deal=${e}`,t=await u(f.id,p.email,a,n,d.reference,r);t.success?await s.from("nudges").update({delivered_at:new Date().toISOString()}).eq("id",f.id):console.error("Failed to send nudge email:",t.error)}return f}async function f(e=20){let r=(!d&&process.env.SUPABASE_SERVICE_ROLE_KEY&&process.env.NEXT_PUBLIC_SUPABASE_URL&&(d=(0,n.eI)(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:!1}})),d);if(!r)throw Error("Service role key not configured");let{data:t,error:i}=await r.from("email_deliveries").select(`
      *,
      resend_id,
      nudge:nudges!inner (
        id,
        deal_id,
        subject,
        body,
        deal:deals!inner (
          reference,
          firm_id
        )
      ),
      reminder_schedule:reminder_schedules!inner (
        kind,
        sequence_number
      )
    `).eq("status","queued").order("created_at").limit(e);if(i)throw i;let a=[],o=process.env.NEXT_PUBLIC_APP_URL||"http://localhost:3000";for(let e of t||[]){if(e.resend_id){await r.from("email_deliveries").update({status:"sent",sent_at:e.sent_at||new Date().toISOString(),updated_at:new Date().toISOString()}).eq("id",e.id),await r.from("nudges").update({delivered_at:new Date().toISOString()}).eq("id",e.nudge_id),a.push({id:e.id,success:!0,resendId:e.resend_id,recovered:!0});continue}await r.from("email_deliveries").update({status:"sending",updated_at:new Date().toISOString()}).eq("id",e.id);try{let t=e.nudge,i=t.deal,n=e.reminder_schedule,d=`${o}/portal?deal=${i.id}`,l=s();if(!l)throw Error("RESEND_API_KEY not configured");let u=`
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
          </head>
          <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1f2937; max-width: 600px; margin: 0 auto; padding: 20px;">
            <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); padding: 30px; border-radius: 12px 12px 0 0;">
              <h1 style="color: white; margin: 0; font-size: 24px;">Double-Loop Tracker</h1>
              <p style="color: #bfdbfe; margin: 8px 0 0; font-size: 14px;">Deal: ${c(i.reference)}</p>
            </div>
            <div style="background: #f9fafb; padding: 30px; border-radius: 0 0 12px 12px; border: 1px solid #e5e7eb; border-top: none;">
              <div style="white-space: pre-wrap; font-size: 15px;">${c(t.body)}</div>
              <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;">
              <div style="text-align: center; margin-top: 24px;">
                <a href="${c(d)}" style="display: inline-block; background: #1e40af; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 500;">
                  View Deal in Portal
                </a>
              </div>
              <p style="font-size: 12px; color: #9ca3af; text-align: center; margin-top: 24px;">
                This email was sent from Double-Loop Tracker. If you didn't expect this, please ignore.
              </p>
            </div>
          </body>
        </html>
      `,p=n?function(e,r,t,i){let a=Buffer.from(i.toLowerCase()).toString("base64url").slice(0,16);return`dl-tracker-${e}-${r}-${t}-${a}`}(i.id,n.kind,n.sequence_number,e.to_email):`dl-tracker-${e.nudge_id}`,{data:f,error:m}=await l.emails.send({from:"Double-Loop Tracker <noreply@doubleloop.example.com>",to:[e.to_email],subject:t.subject,html:u,tags:[{name:"nudge_id",value:t.id},{name:"deal_reference",value:i.reference}],idempotencyKey:p});if(m)throw Error(m.message);await r.from("email_deliveries").update({resend_id:f?.id,status:"sent",sent_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq("id",e.id),await r.from("nudges").update({delivered_at:new Date().toISOString()}).eq("id",t.id),n&&await r.from("reminder_schedules").update({status:"sent",nudge_id:t.id,processed_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq("deal_id",i.id).eq("kind",n.kind).eq("sequence_number",n.sequence_number),a.push({id:e.id,success:!0,resendId:f?.id,idempotencyKey:p})}catch(i){let t=i instanceof Error?i.message:"Unknown error";await r.from("email_deliveries").update({status:"failed",failed_at:new Date().toISOString(),bounce_reason:t,updated_at:new Date().toISOString()}).eq("id",e.id),a.push({id:e.id,success:!1,error:t})}}return a}},5655:(e,r,t)=>{t.d(r,{l:()=>n});var i=t(7721),a=t(1615);async function n(){let e=await (0,a.cookies)();return(0,i.createServerClient)(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,{cookies:{getAll:()=>e.getAll(),setAll(r){try{r.forEach(({name:r,value:t,options:i})=>e.set(r,t,i))}catch{}}}})}}};var r=require("../../../webpack-runtime.js");r.C(e);var t=e=>r(r.s=e),i=r.X(0,[598,972,495],()=>t(2266));module.exports=i})();