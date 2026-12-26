<div align="center">

<img src="assets/dino-logo.png" alt="CPU LIFE logo" width="120">

# CPU LIFE

**An interactive CPU scheduling simulator.**
English / Arabic, works offline, no build step.

</div>

## Pages

### Simulator
- FCFS, SJF (non-preemptive), Priority (non-preemptive, optional aging) and Round Robin.
- Add, edit and delete processes, or load a ready-made sample.
- Start, Pause, Resume, Next step and Reset.
- Live process states, ready queue, event log and Gantt chart.
- Step-by-step CT, TAT, WT and RT for each algorithm, with averages, utilization, throughput and context switches.

### Compare
- All four algorithms on the same process list.
- Ranking by metric, summary table, Round Robin quantum explorer and a Gantt chart for each algorithm.

### Context Switch
- **Context switch:** step through P0 → operating system → P1 and back.
- **Dispatcher:** watch registers move between the CPU and the PCBs, switch between kernel and user mode, and calculate dispatch latency and overhead.

### Process Lab
- Build a process tree with `fork()`, `exec()`, `wait()` and `exit()`, including zombies and cascading termination.

## Formulas

| Metric | Formula |
|---|---|
| Turnaround time (TAT) | `CT − AT` |
| Waiting time (WT) | `TAT − BT` |
| Response time (RT) | `first start − AT` |
| CPU utilization | `busy time ÷ total time × 100` |
| Throughput | `processes ÷ total time` |
| Dispatch latency (in the calculator) | `save time + restore time` |
| Overhead (in the calculator) | `latency ÷ (run time + latency) × 100` |

Ties: FCFS uses row order for equal arrivals. SJF and Priority (lowest number first) use arrival, then row order. In Round Robin, a process arriving as a quantum ends is queued before the preempted one.

## Run

Open `index.html` in any modern browser.

To run the scheduling tests (Node.js required):

```bash
npm test
```

## Project structure

```
index.html
css/        style.css, fonts.css
js/
  scheduler.js    scheduling engine (also used by the tests)
  simulator.js    process table and controls
  calc.js         calculations, comparison table, quantum explorer
  compare.js      comparison banner and Gantt charts
  gantt.js        Gantt rendering
  ctx.js          context switch timeline
  dispatcher.js   dispatcher diagram and calculator
  lab.js          process lab
  i18n.js, app.js
assets/     logo
fonts/      bundled fonts
tests/      scheduler.test.js
```

## نبذة بالعربي

**CPU LIFE** محاكي تفاعلي لجدولة المعالج، فيه أربع صفحات: **المحاكاة** و**المقارنة** و**تبديل السياق** (مع الـ Dispatcher) و**مختبر العمليات**. يدعم العربية والإنجليزية ويعمل بدون إنترنت.

## Team

- **ALAA HIRZALLAH** (Programmer)
- **EMRAN MAHAFDAH**
- **MOHAMAD ELSAYED AHMED**

Released under the MIT License.
