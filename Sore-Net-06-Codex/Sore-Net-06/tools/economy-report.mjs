// Aggregate the same combination of cash, staff, capacity and horizon across seeds.
import {readFileSync,writeFileSync} from 'node:fs'
const rows=file=>JSON.parse(readFileSync('docs/business/'+file+'.json','utf8'))
const format=(n,dec=0)=>n.toLocaleString('id-ID',{maximumFractionDigits:dec})
const mean=(a,k)=>a.reduce((v,r)=>v+r[k],0)/a.length
let report='# Hasil simulasi ekonomi per skenario\n\nRata-rata tiga seed. Pendapatan dan nilai tiket dalam rupiah, waktu dalam menit simulasi aktif. Angka yang belum tercapai diberi tanda —. Okupansi mengukur durasi PC dipakai selama seluruh periode, termasuk jam tutup. Pada skenario kapasitas tetap, bot tidak belanja upgrade dan tidak mengklaim target.\n'
for(const [name,file] of [['v0.7','before'],['v0.8','after']]){
 const all=rows(file)
 report+='\n## '+name+' · kapasitas tetap\n\n| Modal | Pegawai | PC | Menit | Kotor | Bersih | Transaksi | Tiket | Okupansi | Balik modal | Pergi | Reputasi |\n|---:|:---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|\n'
 for(const r of all.filter(v=>!v.growth&&v.seed===17)){
  const a=all.filter(v=>!v.growth&&['cash','staff','size','minutes'].every(k=>r[k]===v[k]))
  report+='| '+[format(r.cash),r.staff?'Dini + Bimo':'Manual',r.size,r.minutes,format(mean(a,'gross')),format(mean(a,'net')),format(mean(a,'transactions'),1),format(mean(a,'avg')),format(mean(a,'occupancy'),1)+'%',a.every(v=>v.payback!==null)?format(mean(a,'payback')/60,2):'—',format(mean(a,'lost'),1),format(mean(a,'rep'),1)].join(' | ')+' |\n'
 }
 report+='\n## '+name+' · strategi ekspansi dari Rp20.000\n\n| Seed | Menit | Kotor | Bersih | Transaksi | Tiket | Okupansi | Balik modal | 7 target | Semua upgrade | Cabang |\n|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|\n'
 for(const r of all.filter(v=>v.growth)){
  report+='| '+[r.seed,r.minutes,format(r.gross),format(r.net),r.transactions,format(r.avg),format(r.occupancy,1)+'%',...['payback','goals','upgrades','empire'].map(k=>r[k]===null?'—':format(r[k]/60,2))].join(' | ')+' |\n'
 }
}
writeFileSync('docs/business/summary.md',report)
