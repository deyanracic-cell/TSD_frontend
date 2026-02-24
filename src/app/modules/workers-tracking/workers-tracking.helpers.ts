export function getNightTimes(
  nightTimeStart: number,
  nightTimeEnd: number,
  date: Date = new Date()
): {nightStart: Date, nightEnd: Date, firstNight: Date} {
  const nightStart = new Date(date);
  nightStart.setHours(nightTimeStart, 0, 0, 0);
  const firstNight = new Date(date);
  firstNight.setHours(nightTimeEnd, 0, 0, 0);
  const nightEnd = new Date(firstNight);
  nightEnd.setDate(nightEnd.getDate() + 1);
  return {nightStart, nightEnd, firstNight};
}

interface PlanInterface {
  periods: {start: Date, end: Date}[]
  time: number;
  workTime: number;
}

export function getNightPlan(timeStart, timeEnd, nightTimeStart, nightTimeEnd, events?: any[], date = new Date()) {
  const {nightStart, nightEnd, firstNight} = getNightTimes(nightTimeStart, nightTimeEnd, date);
  const timeStartDate = new Date(timeStart);
  const timeEndDate = new Date(timeEnd);
  let day: PlanInterface = null;
  if (+timeStartDate > 0) {
    day = {
      periods: [],
      time: 0,
      workTime: 0,
    };
    if ((+timeStartDate) < (+nightStart)) {
      day.periods.push({
        start: (+timeStartDate) > (+firstNight) ? timeStartDate : firstNight,
        end: (+timeEndDate) < +nightStart ? timeEndDate : nightStart,
      });
    }
    if (+timeEndDate > +nightEnd) {
      day.periods.push({
        start: nightEnd,
        end: timeEndDate,
      });
    }

    if (!day.periods.length) {
      day = null;
    } else {
      day.time = day.periods.reduce((acc, period) => acc + ((+period.end) - (+period.start)), 0);
      if (events && events.length) {
        day.workTime = day.periods.reduce((acc, period) => {
          const add = events.reduce((eacc, event) => {
            if (event.work_zone) {
              const zEnter = new Date(event.enter);
              const zOut = new Date(event.out);
              const enter = (+zEnter) < (+period.end) ? ((+zEnter) > (+period.start) ? zEnter : period.start) : null;
              const out = (+zOut) > (+period.start) ? ((+zOut > (+period.end) ? period.end : zOut)) : null;
              if (enter && out) {
                eacc += (+out) - (+enter);
              }
            }
            return eacc;
          }, 0);
          return acc + add;
        }, 0);
        /*
        day.workTime = events.reduce((acc, event) => {
          const enter = (+new Date(event.enter));
          const out = (+new Date(event.out));
          if (event.work_zone) {
            if (enter < (+nightStart)) {
              if (out > (+nightStart)) {
                acc += (+nightStart) - enter;
              } else {
                acc += out - enter;
              }
            }
            if (out > (+nightEnd)) {
              if (enter < (+nightEnd)) {
                acc += out - (+nightEnd);
              } else {
                acc += out - enter;
              }
            }
          }
          return acc;
        }, 0);*/
      }
    }
  }
  let night: PlanInterface = null;
  if (+timeEndDate > 0) {
    night = {
      periods: [],
      time: 0,
      workTime: 0,
    };
    if ((+timeStartDate) < (+firstNight)) {
      night.periods.push({
        start: timeStartDate,
        end: (+timeEndDate) > (+firstNight) ? firstNight : timeEndDate,
      });
    }
    if ((+timeEndDate) > (+nightStart)) {
      night.periods.push({
        start: (+timeStartDate) < (+nightEnd) ? nightStart : timeStartDate,
        end: (+timeEndDate) > (+nightEnd) ? nightEnd : timeEndDate,
      });
    }
    if (!night.periods.length) {
      night = null;
    } else {
      night.time = night.periods.reduce((acc, period) => acc + ((+period.end) - (+period.start)), 0);
      if (events && events.length) {
        night.workTime = night.periods.reduce((acc, period) => {
          const add = events.reduce((eacc, event) => {
            if (event.work_zone) {
              const zEnter = new Date(event.enter);
              const zOut = new Date(event.out);
              const enter = (+zEnter) < (+period.end) ? ((+zEnter) > (+period.start) ? zEnter : period.start) : null;
              const out = (+zOut) > (+period.start) ? ((+zOut > (+period.end) ? period.end : zOut)) : null;
              if (enter && out) {
                eacc += (+out) - (+enter);
              }
            }
            return eacc;
          }, 0);
          return acc + add;
        }, 0);
        /*
        night.workTime = events.reduce((acc, event) => {
          const enter = (+new Date(event.enter));
          const out = (+new Date(event.out));
          if (event.work_zone && out > (+nightStart)) {
            const nightOut = (+out) > (+nightEnd) ? +nightEnd : out;
            if (enter < (+nightStart)) {
              acc += nightOut - (+nightStart);
            } else {
              acc += nightOut - enter;
            }
          }
          return acc;
        }, 0);*/
      }
    }
  }
  return {day, night};
}
