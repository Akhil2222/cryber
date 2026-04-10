// https://weatherspark.com/h/d/62545/2026/2/3/Historical-Weather-on-Tuesday-February-3-2026-in-Milan-Italy#metar-05-50
import { format } from 'date-fns';

function formatURL(date: Date) {
  const ymd = format(date, 'yyyy/M/d');
  const txt = format(date, 'EEEE-MMMM-d-yyyy');
  console.log(ymd, txt);
}

formatURL(new Date('2/4/2026'));
