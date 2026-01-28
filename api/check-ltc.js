export default async function handler(req,res){
  const LTC_ADDRESS="LSEzeFUUKDx1yH73jmTKnDCqfuz9zKdG81";
  const DISCORD_WEBHOOK="YOUR_DISCORD_WEBHOOK";

  const {service,qty,link,usd}=req.body;

  // get LTC price
  const rateRes=await fetch("https://api.coingecko.com/api/v3/simple/price?ids=litecoin&vs_currencies=usd");
  const rate=await rateRes.json();
  const ltcUsd=rate.litecoin.usd;

  const base=(usd/ltcUsd);
  const random=(Math.random()*0.00009)+0.00001;
  const final=(base+random).toFixed(8);

  // respond to frontend
  res.json({ltc:final});

  // background check loop (simplified)
  setTimeout(async()=>{
    const txRes=await fetch(`https://api.blockchair.com/litecoin/dashboards/address/${LTC_ADDRESS}`);
    const txData=await txRes.json();
    const txs=txData.data[LTC_ADDRESS].transactions;

    if(!txs.length) return;

    const tx=txs[0];
    const txInfo=await fetch(`https://api.blockchair.com/litecoin/raw/transaction/${tx}`).then(r=>r.json());
    const outs=txInfo.data[tx].decoded_raw_transaction.vout;

    outs.forEach(o=>{
      if(o.value===Number(final)){
        fetch(DISCORD_WEBHOOK,{
          method:"POST",
          headers:{"Content-Type":"application/json"},
          body:JSON.stringify({
            content:`🟢 PAID ORDER\nService: ${service}\nQty: ${qty}\nLink: ${link}\nPaid: ${final} LTC`
          })
        });
      }
    });
  },15000);
}
