<div align="center">

<img src="assets/readme/banner.png" alt="CPU LIFE - CPU Scheduling Simulator" width="100%">

# CPU LIFE

**An interactive, visual CPU scheduling simulator with a 3D dinosaur theme.**
Add processes, pick an algorithm, watch the CPU decide, and read every number worked out step by step.

![HTML5](https://img.shields.io/badge/HTML5-142D4E?style=for-the-badge&logo=html5&logoColor=7cd4ff)
![CSS3](https://img.shields.io/badge/CSS3-142D4E?style=for-the-badge&logo=css3&logoColor=7cd4ff)
![JavaScript](https://img.shields.io/badge/JavaScript-142D4E?style=for-the-badge&logo=javascript&logoColor=ffd04a)
![Tests](https://img.shields.io/badge/tests-3317%20passing-142D4E?style=for-the-badge&labelColor=0b1a31&color=4fd1a1)
![Languages](https://img.shields.io/badge/EN%20%7C%20AR-RTL%20ready-142D4E?style=for-the-badge&color=7cd4ff)
![License](https://img.shields.io/badge/license-MIT-142D4E?style=for-the-badge&color=ffd04a)

**Programmed by Alaa Hirzallah**

</div>

---

## Repository

| | |
|---|---|
| **Name** | `cpu-life` |
| **Description** | Interactive CPU scheduling simulator (FCFS, SJF, Priority, Round Robin) with Gantt charts, step-by-step TAT/WT/RT calculations and a 3D dinosaur theme. English / Arabic. |
| **Topics** | `cpu-scheduling` `operating-systems` `fcfs` `sjf` `round-robin` `priority-scheduling` `gantt-chart` `simulator` `education` |

---

## Meet the dinosaurs

<table align="center">
  <tr>
    <td align="center" width="33%"><img src="assets/readme/rex.png" alt="Rex" width="260"><br><b>Rex</b><br><sub>The fierce original of the family</sub></td>
    <td align="center" width="33%"><img src="assets/readme/spino.png" alt="Spino" width="260"><br><b>Spino</b><br><sub>The sailback of the jungle</sub></td>
    <td align="center" width="33%"><img src="assets/readme/azure.png" alt="Azure" width="260"><br><b>Azure</b><br><sub>The official mascot of CPU LIFE</sub></td>
  </tr>
</table>

Azure is the face of the app: it floats in the 3D hero of the main screen and its head is the logo. The theme is a fixed navy palette built around **`#142D4E`**, on a plain, clean background.

---

## What is CPU LIFE?

The CPU can run only one process at a time, so the operating system must constantly decide **which process in the ready queue gets the CPU next**. CPU LIFE turns that decision into something you can see and play with. You build a set of processes, choose a scheduling algorithm, and replay the schedule one time unit at a time while the app calculates every metric for you.

## Features

### Simulator
- **Four algorithms:** FCFS, SJF (non-preemptive), Priority (non-preemptive) and Round Robin with an adjustable time quantum.
- **Live process editing:** add, edit and delete processes (arrival, burst, priority) with instant validation.
- **Playback controls:** Start, Pause, Resume, Next step, Reset and a speed slider.
- **Live state pipeline:** watch every process move through New, Ready, Running and Terminated, with the ready queue and an event log explaining each decision.
- **Animated Gantt chart:** includes CPU idle gaps and a moving time cursor.
- **Ready-made examples:** classic FCFS, SJF, Round Robin and Priority sets, a convoy-effect case, an idle-gap case and a starvation demo.
- **Aging:** raise the priority of waiting processes every N time units to solve starvation in Priority scheduling.

### Step-by-step calculations
Each algorithm is calculated **on its own**, with its own tab, Gantt chart and table showing **CT, TAT, WT and RT for every process**, the working shown under each number (for example `TAT = 23 − 3`), the averages with their sums, **throughput** and **CPU utilization**.

### Live CPU view
A 3D processor chip you can drag and rotate. The running process lights the die in its own colour, the ready queue and the finished shelf update on every tick, and context switches are explained as they happen.

### Compare
- **Compare by metric:** pick WT, TAT, RT, utilization, throughput or context switches and see all four algorithms ranked, with the winner and the gap to the best.
- Summary table of all algorithms with the best value in every column highlighted. Click a row to open its full calculation.
- Bar charts for average waiting, turnaround and response time and CPU utilization.
- **Quantum explorer:** drag a slider to see how the Round Robin quantum changes waiting time, response time and context switches.

### Learn and explore
- Interactive summary of the scheduling criteria: tap one to see its formula and the live value from your simulation.
- Queues and context-switch visualisation, a process lab (`fork`, `exec`, `wait`, `exit`, zombies and orphans), process states, PCB, memory layout and IPC demos.

### Experience
- 3D dinosaur hero, 3D buttons and cards.
- Full **English / Arabic** support with right-to-left layout.
- Responsive for desktop, tablet and phone. Works fully **offline** (fonts are bundled).

---

## Metrics and formulas

| Metric | Formula |
|---|---|
| Completion time (CT) | the time the process finishes |
| Turnaround time (TAT) | `CT − AT` |
| Waiting time (WT) | `TAT − BT` |
| Response time (RT) | `first start − AT` |
| CPU utilization | `busy time ÷ total time × 100` |
| Throughput | `processes ÷ total time` |

## Algorithms and tie-breaking

| Algorithm | Type | Rule | Tie-break |
|---|---|---|---|
| **FCFS** | non-preemptive | earliest arrival first | row order |
| **SJF** | non-preemptive | shortest burst first | arrival, then row order |
| **Priority** | non-preemptive | lowest number = highest priority | arrival, then row order |
| **Round Robin** | preemptive | FIFO queue, one quantum per turn | a process arriving when a quantum ends is queued before the preempted one |

All simulation is done one time unit at a time, so every result is exact and the interface replays the real schedule.

---

## Getting started

No installation and no build step.

```bash
git clone https://github.com/<your-username>/cpu-life.git
cd cpu-life
# open index.html in any modern browser
```

Run the test suite (Node.js required):

```bash
npm test        # or: node tests/scheduler.test.js
```

The tests compare the engine against schedules worked out by hand and add property checks over many random process sets (3,317 checks).

## Project structure

```
cpu-life/
├── index.html            # single page application
├── css/                  # theme and fonts
├── js/
│   ├── scheduler.js      # pure scheduling engine (no DOM), also used by the tests
│   ├── simulator.js      # process table, controls, state pipeline, results
│   ├── calc.js           # per-algorithm calculations, compare table, quantum explorer
│   ├── compare.js        # comparison bars and cards
│   ├── gantt.js          # Gantt rendering
│   ├── ctx.js · lab.js · learn.js
│   └── i18n.js           # English / Arabic
├── assets/               # Azure mascot, README art
├── fonts/                # bundled fonts for offline use
└── tests/scheduler.test.js
```

---

## نبذة بالعربي

**CPU LIFE** محاكي تفاعلي لجدولة المعالج. أضف العمليات، اختر الخوارزمية (FCFS, SJF, Priority, Round Robin) وشاهد المعالج وهو يقرر، مع حساب **CT و TAT و WT و RT** والمتوسطات والـ Throughput خطوة بخطوة لكل خوارزمية على حدة، وصفحة مقارنة، وتصميم ثلاثي الأبعاد بطابع الديناصورات. يدعم العربية والإنجليزية ويعمل بدون إنترنت.

---

<div align="center">

## Team

| | |
|---|---|
| **ALAA HIRZALLAH** | Programmer |
| **EMRAN MAHAFDAH** | Team member |
| **MOHAMAD ELSAYED AHMED** | Team member |

**Programmed by Alaa Hirzallah**

<sub>Released under the MIT License.</sub>

</div>
