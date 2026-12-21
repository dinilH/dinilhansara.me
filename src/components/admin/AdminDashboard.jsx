'use client';

import {useEffect, useState} from 'react';

const number = value => Number(value || 0).toLocaleString();
const sriLankaDate = () => new Date(Date.now() + 330 * 60000).toISOString().slice(0,10);
const daysBefore = (date, days) => new Date(Date.parse(date) - days * 86400000).toISOString().slice(0,10);

async function request(url, options) {
  const response = await fetch(url, {cache:'no-store', ...options});
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.error || 'Request failed. Please try again.');
    error.status = response.status;
    throw error;
  }
  return data;
}

function TrafficChart({daily}) {
  const [metric, setMetric] = useState('views');
  const [selected, setSelected] = useState(null);
  const maximum = Math.max(1, ...daily.map(day => Number(day[metric])));
  const point = (day, index) => [48 + index * 700 / Math.max(1,daily.length-1), 220 - Number(day[metric]) / maximum * 180];
  const points = daily.map((day,index) => point(day,index).join(',')).join(' ');
  const active = daily.find(day => day.date === selected);
  return <section className="admin-panel">
    <div className="admin-panel-heading"><h2>Traffic over time</h2>
      <div className="admin-segments" aria-label="Chart metric">
        {['views','sessions'].map(value => <button key={value} type="button" aria-pressed={metric===value} onClick={()=>setMetric(value)}>{value==='views'?'Page views':'Sessions'}</button>)}
      </div>
    </div>
    <p className="admin-muted">Daily totals · Sri Lanka time (UTC+5:30)</p>
    <div className="admin-chart">
      <svg viewBox="0 0 790 265" role="img" aria-label={'Daily '+metric+' from '+daily[0]?.date+' to '+daily.at(-1)?.date}>
        <title>Daily {metric}. Exact values are available in the daily counts table below.</title>
        {[0,.5,1].map(ratio => <g key={ratio}>
          <line x1="48" x2="748" y1={220-ratio*180} y2={220-ratio*180} stroke="#e8e8ee"/>
          <text x="36" y={225-ratio*180} textAnchor="end">{Math.round(maximum*ratio)}</text>
        </g>)}
        <polygon points={'48,220 '+points+' 748,220'} fill="#eeeafa"/>
        <polyline points={points} fill="none" stroke="#7773a8" strokeWidth="3" strokeLinejoin="round"/>
        {daily.map((day,index)=>{
          const [x,y]=point(day,index);
          return <circle key={day.date} cx={x} cy={y} r="5" fill="#7773a8"
            onMouseEnter={()=>setSelected(day.date)} onClick={()=>setSelected(day.date)}>
            <title>{day.date+' · '+number(day[metric])+' '+metric}</title>
          </circle>;
        })}
        <text x="48" y="250">{daily[0]?.date}</text>
        <text x="748" y="250" textAnchor="end">{daily.at(-1)?.date}</text>
      </svg>
    </div>
    <p className="admin-chart-caption" aria-live="polite">{active ? active.date+' · '+number(active[metric])+' '+metric : 'Point to a date to see its count.'}</p>
    <details><summary>Daily counts</summary><div className="admin-table-scroll">
      <table><thead><tr><th>Date</th><th>Page views</th><th>Sessions</th></tr></thead>
        <tbody>{daily.map(day=><tr key={day.date}><td>{day.date}</td><td>{number(day.views)}</td><td>{number(day.sessions)}</td></tr>)}</tbody>
      </table>
    </div></details>
  </section>;
}

function Breakdown({title, rows, metric='views'}) {
  const maximum = Math.max(1,...rows.map(row=>Number(row[metric])));
  return <section className="admin-panel">
    <h2>{title}</h2><p className="admin-muted">{metric==='views'?'Page views':'Sessions'}</p>
    {rows.length===0 ? <p className="admin-empty">No traffic in this period.</p> :
      <ul className="admin-breakdown">{rows.map(row=><li key={row.name}>
        <div><span>{row.name}</span><strong>{number(row[metric])}</strong></div>
        <meter min="0" max={maximum} value={row[metric]} aria-label={row.name+' '+metric}/>
      </li>)}</ul>}
  </section>;
}

function CampaignBuilder() {
  const [values,setValues]=useState({page:'/',source:'cv',medium:'pdf',campaign:'pitch',content:'',term:''});
  const [message,setMessage]=useState('');
  const url = new URL(values.page,'https://www.dinilhansara.me');
  for (const key of ['source','medium','campaign','content','term']) {
    if (values[key].trim()) url.searchParams.set('utm_'+key,values[key].trim());
  }
  const copy = async () => {
    try {await navigator.clipboard.writeText(url.href); setMessage('Link copied.');}
    catch {setMessage('Select the link below and copy it.');}
  };
  return <section className="admin-panel">
    <h2>Campaign link builder</h2>
    <p className="admin-muted">Use a tagged link in your CV, email, or social posts to identify the source.</p>
    <div className="admin-builder">
      <label>Landing page<select value={values.page} onChange={e=>setValues({...values,page:e.target.value})}>
        <option value="/">Home</option><option value="/works">Works</option><option value="/about">About</option>
      </select></label>
      {['source','medium','campaign','content','term'].map(key=><label key={key}>{key}<input maxLength={128} value={values[key]} onChange={e=>setValues({...values,[key]:e.target.value})}/></label>)}
    </div>
    <label className="admin-link-output">Tagged URL<input readOnly value={url.href} onFocus={e=>e.target.select()}/></label>
    <button type="button" onClick={copy}>Copy link</button><span className="admin-feedback" role="status">{message}</span>
  </section>;
}

function exportCSV(report) {
  const cell = value => {
    const text = String(value ?? '');
    return '"' + (/^[=+@\-\t\r\n]/.test(text) ? "'" : '') + text.replaceAll('"','""') + '"';
  };
  const rows = [['Date','Page views','Sessions'], ...report.daily.map(d=>[d.date,d.views,d.sessions]),
    [], ['Source','Medium','Campaign','Term','Content','Page views','Sessions'],
    ...report.campaigns.map(c=>[c.source,c.medium,c.campaign,c.term,c.content,c.views,c.sessions])];
  const url = URL.createObjectURL(new Blob(['\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url; link.download='portfolio-traffic-'+report.daily[0]?.date+'-'+report.daily.at(-1)?.date+'.csv';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}

export default function AdminDashboard() {
  const [auth,setAuth]=useState('checking');
  const [error,setError]=useState('');
  const [busy,setBusy]=useState(false);
  const [loading,setLoading]=useState(false);
  const [report,setReport]=useState(null);
  const [filters,setFilters]=useState(null);
  const [query,setQuery]=useState(null);
  const [refresh,setRefresh]=useState(0);

  useEffect(()=>{
    const end=sriLankaDate();
    const initial={start:daysBefore(end,29),end,source:'',medium:'',campaign:''};
    setFilters(initial); setQuery(initial);
    let alive=true;
    request('/api/admin/session').then(data=>{
      if(alive)setAuth(data.authenticated?'signed-in':'signed-out');
    }).catch(err=>{if(alive){setError(err.message);setAuth('signed-out');}});
    return ()=>{alive=false;};
  },[]);

  useEffect(()=>{
    if(auth!=='signed-in' || !query)return;
    const controller=new AbortController();
    setLoading(true); setError(''); setReport(null);
    request('/api/admin/traffic?'+new URLSearchParams(query),{signal:controller.signal})
      .then(setReport).catch(err=>{
        if(err.name==='AbortError')return;
        setError(err.message);
        if(err.status===401)setAuth('signed-out');
      }).finally(()=>{if(!controller.signal.aborted)setLoading(false);});
    return ()=>controller.abort();
  },[auth,query,refresh]);

  async function login(event) {
    event.preventDefault(); setBusy(true); setError('');
    const form=new FormData(event.currentTarget);
    try {
      await request('/api/admin/session',{method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({email:form.get('email'),password:form.get('password')})});
      setAuth('signed-in');
    } catch(err){setError(err.message);}
    finally{setBusy(false);}
  }
  async function logout() {
    setBusy(true);setError('');
    try {
      await request('/api/admin/session',{method:'DELETE'});
      setReport(null);setAuth('signed-out');
    } catch(err){setError(err.message);}
    finally{setBusy(false);}
  }

  return <main className="admin-page">
    <div className="admin-topbar"><a href="/">Dinil Hansara <span>Portfolio</span></a>
      {auth==='signed-in' && <button onClick={logout} disabled={busy}>Sign out</button>}
    </div>
    {auth==='checking' ? <p role="status">Checking your session…</p> : auth!=='signed-in' ?
      <section className="admin-panel admin-login">
        <h1>Welcome back.</h1><p className="admin-muted">Sign in to view your portfolio traffic.</p>
        <form onSubmit={login}>
          <label>Email<input name="email" type="email" autoComplete="username" required maxLength={254}/></label>
          <label>Password<input name="password" type="password" autoComplete="current-password" required maxLength={1024}/></label>
          <button disabled={busy}>{busy?'Signing in…':'Sign in'}</button>
        </form>
        {error && <p className="admin-error" role="alert">{error}</p>}
      </section> : <>
        <div className="admin-heading"><div><h1>Portfolio insights</h1><p>See how people find and explore your work.</p></div>
          <button disabled={!report || loading} onClick={()=>exportCSV(report)}>Export CSV</button></div>
        <form className="admin-panel admin-filters" onSubmit={e=>{e.preventDefault();setQuery({...filters});}}>
          <label>From<input type="date" required value={filters.start} onChange={e=>setFilters({...filters,start:e.target.value})}/></label>
          <label>To<input type="date" required min={filters.start} value={filters.end} onChange={e=>setFilters({...filters,end:e.target.value})}/></label>
          {['source','medium','campaign'].map(key=><label key={key}>{key}<input placeholder="All" maxLength={128} value={filters[key]} onChange={e=>setFilters({...filters,[key]:e.target.value})}/></label>)}
          <button disabled={loading}>Apply filters</button>
          <button type="button" disabled={loading} onClick={()=>setRefresh(value=>value+1)}>Refresh</button>
          <div className="admin-presets">{[7,30,90].map(days=><button type="button" key={days} onClick={()=>{
            const end=sriLankaDate();const next={...filters,start:daysBefore(end,days-1),end};setFilters(next);setQuery(next);
          }}>Last {days} days</button>)}
          <button type="button" onClick={()=>{const next={...filters,source:'',medium:'',campaign:''};setFilters(next);setQuery(next);}}>Clear source filters</button></div>
        </form>
        {error && <p role="alert" className="admin-error">{error}</p>}
        {loading && <p role="status">Loading traffic…</p>}
        {report && <div aria-live="polite">
          <div className="admin-totals">
            <section className="admin-panel"><p>Page views</p><strong>{number(report.views)}</strong></section>
            <section className="admin-panel"><p>Sessions</p><strong>{number(report.sessions)}</strong></section>
            <section className="admin-panel"><p>Views per session</p><strong>{report.sessions ? (report.views/report.sessions).toFixed(1) : '0'}</strong></section>
          </div>
          {report.views===0 && <p className="admin-empty">No visits match this period. Share a tagged link to start collecting traffic.</p>}
          <TrafficChart daily={report.daily}/>
          <div className="admin-grid"><Breakdown title="Traffic sources" rows={report.sources}/>
            <Breakdown title="Top pages" rows={report.pages}/></div>
          <section className="admin-panel"><h2>Campaign performance</h2><p className="admin-muted">Top 100 combinations by page views. Filters use exact values.</p>
            <div className="admin-table-scroll"><table><thead><tr>{['Source','Medium','Campaign','Term','Content','Views','Sessions'].map(label=><th key={label}>{label}</th>)}</tr></thead>
              <tbody>{report.campaigns.map((row,index)=><tr key={index}>{[row.source,row.medium,row.campaign,row.term||'—',row.content||'—',number(row.views),number(row.sessions)].map((value,i)=><td key={i}>{value}</td>)}</tr>)}</tbody>
            </table></div>
          </section>
          <div className="admin-grid"><Breakdown title="Landing pages" rows={report.landings} metric="sessions"/>
            <Breakdown title="Referring websites" rows={report.referrers}/><Breakdown title="Device sizes" rows={report.devices}/></div>
        </div>}
        <CampaignBuilder/>
        <p className="admin-notes">Sessions are grouped per browser tab with a 30-minute inactivity window. A new campaign starts a new session. Sessions are counted within the selected dates and can appear on more than one day. Device categories use viewport width. Direct traffic includes visits with an unavailable referrer. Sources and referrers show the top 50 results. Blocking storage, tracking protection, and automated visits can affect counts.</p>
      </>}
  </main>;
}
