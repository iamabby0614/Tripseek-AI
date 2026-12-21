import {it,expect,vi,afterEach} from 'vitest';
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();});
it('reuses a completed search after reload without another API call and isolates changed dates',async()=>{
 vi.resetModules();vi.stubEnv('VITE_DATA_MODE','api');
 const saved=new Map();vi.stubGlobal('sessionStorage',{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)});
 const response={budget_type:'airfare',demo:false,partial:false,pending_count:0,search_status:'complete',destinations:[{id:1,status:'fits',currency:'TWD',price:9000}],comparisons:[]};
 const fetch=vi.fn().mockResolvedValue({ok:true,json:async()=>structuredClone(response)});vi.stubGlobal('fetch',fetch);
 const form={origin:'台北 (TPE)',country:'日本',start:'2099-12-01',end:'2099-12-06',budget:10000};
 await (await import('./travel')).searchBudgetTrips(form);
 vi.resetModules();
 expect((await (await import('./travel')).searchBudgetTrips(form)).destinations[0].price).toBe(9000);
 expect(fetch).toHaveBeenCalledTimes(1);
 await (await import('./travel')).searchBudgetTrips({...form,end:'2099-12-07'});
 expect(fetch).toHaveBeenCalledTimes(2);
});
