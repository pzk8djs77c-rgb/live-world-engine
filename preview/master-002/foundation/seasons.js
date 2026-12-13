// The simulation owns the calendar. Manual inspection only retargets the visual mix.
export const seasons = ['spring','summer','autumn','winter'];
export const names = ['Весна','Лето','Осень','Зима'];
const clamp = x => Math.max(0, Math.min(1, x));
const smooth = x => clamp(x) ** 2 * (3 - 2 * clamp(x));

export function readCalendar(day, fraction = 0, daysPerSeason = 90) {
  const phase = ((Math.max(1, day) - 1 + fraction) / daysPerSeason) % 4;
  const index = Math.floor(phase);
  const age = phase - index;
  // The final third of each season gives way to the next one.
  const blend = smooth((age - .67) / .33);
  const weights = [0,0,0,0];
  weights[index] = 1 - blend;
  weights[(index + 1) % 4] = blend;
  return {index, age, weights};
}

export class SeasonEngine {
  constructor({daysPerSeason=90, duration=3200, mode='auto'}={}) {
    this.daysPerSeason=daysPerSeason;
    this.duration=duration;
    this.mode=seasons.includes(mode)?mode:'auto';
    this.weights=null;
    this.start=null;
    this.previousDate=null;
    this.progress=1;
  }
  select(mode) {
    if(mode===this.mode || (mode!=='auto' && !seasons.includes(mode)))return;
    this.mode=mode;
    this.start=null;
  }
  update({day,dayFraction=0},now) {
    const {index,age,weights}=readCalendar(day,dayFraction,this.daysPerSeason);
    const selected=seasons.indexOf(this.mode);
    if(selected>=0)weights.forEach((_,i)=>weights[i]=Number(i===selected));
    if(!this.weights)this.weights=weights.slice();
    const date=day+dayFraction;
    if(this.mode==='auto' && this.previousDate!==null && Math.abs(date-this.previousDate)>1.5)this.start=null;
    this.previousDate=date;
    if(!this.start){
      this.start={at:now,weights:this.weights.slice()};
      if(this.start.weights.every((v,i)=>v===weights[i]))this.start.at-=this.duration;
    }
    this.progress=clamp((now-this.start.at)/this.duration);
    const amount=smooth(this.progress);
    for(let i=0;i<4;i++)this.weights[i]=this.start.weights[i]*(1-amount)+weights[i]*amount;
    const [spring,summer,autumn,winter]=this.weights;
    const morning=.5+.5*Math.cos((dayFraction-.045)*Math.PI*2);
    return {
      index:selected<0?index:selected,age,mode:this.mode,weights:this.weights,
      spring,summer,autumn,winter,morning,progress:this.progress,
      snow:smooth((winter-.08)/.88),ice:smooth((winter-.24)/.76),
      bare:smooth((winter-.04)/.72),glow:.07+.65*autumn+1.6*winter,
      mist:autumn*(.3+.7*morning**6)
    };
  }
}
