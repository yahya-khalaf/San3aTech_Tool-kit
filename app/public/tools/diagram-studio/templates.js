/* San3a Diagram Studio: template library.
 * Each template is plain data: add a new one by appending an object to TEMPLATES.
 *   id        unique slug, used in the URL (#t=<id>)
 *   name      card title
 *   category  one of CATEGORIES (ids)
 *   kind      Mermaid diagram family (used for the prompt, the blocks editor and quick-add snippets)
 *   use       one line: when to pick this diagram
 *   hint      extra instruction for the LLM prompt (how to map messy text onto this diagram)
 *   code      the Mermaid template (Mermaid v11 syntax)
 */
window.S3_CATEGORIES = [
  { id: 'process', name: 'Process and flow' },
  { id: 'structure', name: 'Structure and ideas' },
  { id: 'time', name: 'Time and planning' },
  { id: 'data', name: 'Data and comparison' },
  { id: 'systems', name: 'Systems and software' }
];

window.S3_TEMPLATES = [
  {
    id: 'process-steps',
    name: 'Process steps',
    category: 'process',
    kind: 'flowchart',
    use: 'A sequence of steps from start to finish, left to right.',
    hint: 'Turn each step of the text into one box, in order. Keep labels short (2 to 6 words).',
    code: `flowchart LR
    A([Idea]) --> B[Sketch the design]
    B --> C[Model it in CAD]
    C --> D[3D print the parts]
    D --> E[Assemble and wire]
    E --> F([Working prototype])`
  },
  {
    id: 'decision-flow',
    name: 'Decision flowchart',
    category: 'process',
    kind: 'flowchart',
    use: 'Steps with yes/no questions that branch the path.',
    hint: 'Use diamond {question?} nodes for every decision and label the outgoing links (Yes / No).',
    code: `flowchart TD
    A([Robot does not move]) --> B{Battery charged?}
    B -- No --> C[Charge the battery]
    C --> B
    B -- Yes --> D{Motor driver LED on?}
    D -- No --> E[Check the wiring to the driver]
    D -- Yes --> F{Motors spin when tested alone?}
    F -- No --> G[Replace the motor]
    F -- Yes --> H[Check the code logic]
    E --> D
    G --> I([Problem solved])
    H --> I`
  },
  {
    id: 'troubleshoot-loop',
    name: 'Iteration loop',
    category: 'process',
    kind: 'flowchart',
    use: 'A repeating cycle such as build, test, improve.',
    hint: 'Place the cycle stages as boxes and connect the last one back to the first.',
    code: `flowchart LR
    A[Plan] --> B[Build]
    B --> C[Test]
    C --> D[Reflect]
    D --> A
    C -. works .-> E([Share the project])`
  },
  {
    id: 'swimlanes',
    name: 'Swimlanes',
    category: 'process',
    kind: 'flowchart',
    use: 'A process where different people or teams own different steps.',
    hint: 'Make one subgraph per person or team and put each step inside the subgraph of whoever does it.',
    code: `flowchart LR
    subgraph Student
      A[Registers online] --> B[Fills the survey]
    end
    subgraph Sales team
      C[Confirms payment] --> D[Sends welcome email]
    end
    subgraph Instructor
      E[Prepares the kit] --> F[Runs session one]
    end
    B --> C
    D --> E`
  },
  {
    id: 'input-process-output',
    name: 'Input, process, output',
    category: 'process',
    kind: 'flowchart',
    use: 'What goes in, what happens to it, what comes out.',
    hint: 'Put inputs on the left, processing in the middle subgraph, outputs on the right.',
    code: `flowchart LR
    I1[/Temperature sensor/] --> P
    I2[/Light sensor/] --> P
    subgraph P [Microcontroller]
      P1[Read values] --> P2[Compare with limits]
    end
    P --> O1[\\Fan on or off\\]
    P --> O2[\\Status LED\\]`
  },
  {
    id: 'mind-map',
    name: 'Mind map',
    category: 'structure',
    kind: 'mindmap',
    use: 'One central idea with branches and sub-points.',
    hint: 'The root is the main topic. Each level of indentation is one level deeper. Keep each node to a few words.',
    code: `mindmap
  root((Physical AI))
    Sensing
      Cameras
      Distance sensors
      IMU
    Thinking
      Rules
      Machine learning
    Acting
      Motors
      Servos
      Speakers
    Projects
      Line follower
      Smart bin`
  },
  {
    id: 'org-chart',
    name: 'Hierarchy tree',
    category: 'structure',
    kind: 'flowchart',
    use: 'An organisation chart, a topic broken into parts, or any tree.',
    hint: 'Top node is the whole; each child connects down from its parent.',
    code: `flowchart TD
    A[San3a Academy] --> B[Kids programs]
    A --> C[Adult courses]
    A --> D[Employability]
    B --> B1[Robotics]
    B --> B2[Coding]
    C --> C1[CAD]
    C --> C2[Physical AI]
    D --> D1[PCB design]`
  },
  {
    id: 'concept-map',
    name: 'Concept map',
    category: 'structure',
    kind: 'flowchart',
    use: 'Ideas connected by labelled relationships.',
    hint: 'Each concept is a rounded node; every link carries a short verb phrase as its label.',
    code: `flowchart TD
    A(Electricity) -->|flows through| B(Circuit)
    B -->|contains| C(Resistor)
    B -->|contains| D(LED)
    C -->|limits| E(Current)
    E -->|lights| D`
  },
  {
    id: 'block-layout',
    name: 'Block layout',
    category: 'structure',
    kind: 'block',
    use: 'Parts placed in a grid, like a system or a page layout.',
    hint: 'Set the number of columns, then list the blocks row by row. Use arrows only where parts connect.',
    code: `block-beta
  columns 3
  sensors["Sensors"] brain["Microcontroller"] motors["Motors"]
  power["Battery"]:3
  sensors --> brain
  brain --> motors`
  },
  {
    id: 'timeline',
    name: 'Timeline',
    category: 'time',
    kind: 'timeline',
    use: 'Events or milestones in date order.',
    hint: 'Each line is "period : event". Several events in the same period go on the same line separated by " : ".',
    code: `timeline
    title Course journey
    Week 1 : Welcome session : Kit unboxing
    Week 2 : First circuit
    Week 3 : Sensors and inputs
    Week 4 : Motors and outputs
    Week 5 : Final project : Demo day`
  },
  {
    id: 'timeline-sections',
    name: 'Timeline in phases',
    category: 'time',
    kind: 'timeline',
    use: 'A timeline grouped into phases or stages.',
    hint: 'Use "section <phase>" lines to group the periods.',
    code: `timeline
    title Project phases
    section Discover
      Day 1 : Pick a problem
      Day 2 : Research users
    section Build
      Day 3 : First prototype
      Day 4 : Test and fix
    section Share
      Day 5 : Present to the class`
  },
  {
    id: 'gantt',
    name: 'Gantt plan',
    category: 'time',
    kind: 'gantt',
    use: 'Tasks with start dates and durations.',
    hint: 'Keep the dateFormat line. Each task is "Task name :id, start date or after id, duration".',
    code: `gantt
    title Course launch plan
    dateFormat YYYY-MM-DD
    section Prepare
      Write the syllabus   :a1, 2026-12-01, 5d
      Order the kits       :a2, after a1, 7d
    section Promote
      Social media posts   :b1, 2026-12-03, 10d
      Open registration    :b2, after b1, 5d
    section Deliver
      First cohort starts  :milestone, m1, after a2, 0d`
  },
  {
    id: 'user-journey',
    name: 'User journey',
    category: 'time',
    kind: 'journey',
    use: 'How a person feels at each step of an experience (1 to 5).',
    hint: 'Each task is "Task: score 1-5: who". Group tasks with "section".',
    code: `journey
    title A student's first week
    section Before the course
      Finds the course online: 4: Student
      Registers and pays: 3: Student, Parent
    section First session
      Meets the instructor: 5: Student
      Builds the first circuit: 4: Student
    section At home
      Practices with the kit: 3: Student`
  },
  {
    id: 'kanban',
    name: 'Kanban board',
    category: 'time',
    kind: 'kanban',
    use: 'Tasks sorted into columns such as To do, Doing, Done.',
    hint: 'Each column is an id with a [Title]; tasks are indented under their column, each with an id and [text].',
    code: `kanban
  todo[To do]
    t1[Record the intro video]
    t2[Print the worksheets]
  doing[In progress]
    t3[Test the robot kit]
  done[Done]
    t4[Book the lab]
    t5[Write the syllabus]`
  },
  {
    id: 'pie',
    name: 'Pie chart',
    category: 'data',
    kind: 'pie',
    use: 'Parts of a whole.',
    hint: 'Each slice is "Label" : number. Numbers must be positive.',
    code: `pie showData
    title Where students heard about us
    "Facebook" : 42
    "Friends" : 28
    "School visits" : 18
    "Website" : 12`
  },
  {
    id: 'bar-chart',
    name: 'Bar chart',
    category: 'data',
    kind: 'xychart',
    use: 'Compare amounts across categories.',
    hint: 'Keep x-axis labels and bar values in the same order and count. Set the y-axis range to cover the values.',
    code: `xychart-beta
    title "Students per course"
    x-axis ["Robotics", "Coding", "CAD", "Physical AI", "PCB"]
    y-axis "Students" 0 --> 120
    bar [96, 84, 52, 40, 28]`
  },
  {
    id: 'line-chart',
    name: 'Line chart',
    category: 'data',
    kind: 'xychart',
    use: 'A value changing over time.',
    hint: 'x-axis holds the periods, line holds one value per period, in order.',
    code: `xychart-beta
    title "Monthly registrations"
    x-axis [Jan, Feb, Mar, Apr, May, Jun]
    y-axis "Registrations" 0 --> 200
    line [45, 60, 82, 110, 150, 175]
    bar [45, 60, 82, 110, 150, 175]`
  },
  {
    id: 'quadrant',
    name: 'Priority matrix',
    category: 'data',
    kind: 'quadrant',
    use: 'Place items on two axes, such as effort versus impact.',
    hint: 'Points are "Name: [x, y]" with x and y between 0 and 1.',
    code: `quadrantChart
    title Which course ideas to build first
    x-axis Low effort --> High effort
    y-axis Low impact --> High impact
    quadrant-1 Plan carefully
    quadrant-2 Do first
    quadrant-3 Maybe later
    quadrant-4 Skip
    Arduino basics: [0.25, 0.8]
    Drone building: [0.85, 0.75]
    Sticker design: [0.2, 0.2]
    VR headset: [0.9, 0.3]
    Smart home: [0.55, 0.65]`
  },
  {
    id: 'sankey',
    name: 'Flow amounts (Sankey)',
    category: 'data',
    kind: 'sankey',
    use: 'How a quantity splits and flows between stages.',
    hint: 'Each line is "source,target,value" with no spaces around commas. Wrap a name in double quotes if it contains a comma.',
    code: `sankey-beta

Visitors,Signed up,300
Visitors,Left,700
Signed up,Attended,240
Signed up,No show,60
Attended,Finished,200
Attended,Dropped,40`
  },
  {
    id: 'comparison',
    name: 'Side-by-side comparison',
    category: 'data',
    kind: 'flowchart',
    use: 'Two or three options with their points listed under each.',
    hint: 'One subgraph per option, each point is a box inside it, stacked top to bottom.',
    code: `flowchart TB
    subgraph A [Arduino Uno]
      direction TB
      A1[Easy for beginners] ~~~ A2[5V logic] ~~~ A3[No Wi-Fi]
    end
    subgraph B [ESP32]
      direction TB
      B1[Built-in Wi-Fi and Bluetooth] ~~~ B2[3.3V logic] ~~~ B3[Faster and cheaper]
    end`
  },
  {
    id: 'sequence',
    name: 'Sequence of messages',
    category: 'systems',
    kind: 'sequence',
    use: 'Who sends what to whom, in time order.',
    hint: 'Declare each participant, then one line per message: A->>B: message. Use -->> for replies.',
    code: `sequenceDiagram
    participant S as Student
    participant W as Website
    participant T as Team
    S->>W: Fills the registration form
    W->>T: New registration alert
    T-->>S: Welcome email with schedule
    S->>T: Asks about the kit
    T-->>S: Kit list and pickup time`
  },
  {
    id: 'state',
    name: 'State machine',
    category: 'systems',
    kind: 'state',
    use: 'The states something can be in and what moves it between them.',
    hint: 'Each line is "StateA --> StateB : trigger". [*] is the start or end.',
    code: `stateDiagram-v2
    [*] --> Idle
    Idle --> Following : Line detected
    Following --> Turning : Line lost
    Turning --> Following : Line found
    Following --> Stopped : Obstacle ahead
    Stopped --> Following : Path clear
    Stopped --> [*] : Power off`
  },
  {
    id: 'class',
    name: 'Class diagram',
    category: 'systems',
    kind: 'class',
    use: 'Objects, their properties and methods, and how they relate.',
    hint: 'One class block per object with +property and +method() lines, then relationship lines.',
    code: `classDiagram
    class Robot {
      +String name
      +int battery
      +move()
      +stop()
    }
    class Sensor {
      +String type
      +read() float
    }
    class Motor {
      +int speed
      +spin(speed)
    }
    Robot "1" *-- "many" Sensor : has
    Robot "1" *-- "2" Motor : drives`
  },
  {
    id: 'er',
    name: 'Data model (ER)',
    category: 'systems',
    kind: 'er',
    use: 'Tables or entities and how they relate.',
    hint: 'One block per entity with "type name" fields, then relationship lines like A ||--o{ B : label.',
    code: `erDiagram
    STUDENT ||--o{ ENROLLMENT : makes
    COURSE ||--o{ ENROLLMENT : has
    INSTRUCTOR ||--o{ COURSE : teaches
    STUDENT {
      string name
      string phone
    }
    COURSE {
      string title
      int sessions
    }`
  },
  {
    id: 'git-graph',
    name: 'Git branches',
    category: 'systems',
    kind: 'git',
    use: 'Branches, commits and merges in a code project.',
    hint: 'Use commit, branch <name>, checkout <name> and merge <name> lines in order.',
    code: `gitGraph
    commit id: "Start project"
    branch sensors
    checkout sensors
    commit id: "Add distance sensor"
    commit id: "Tune readings"
    checkout main
    commit id: "Fix motor pins"
    merge sensors
    commit id: "Release v1"`
  },
  {
    id: 'architecture',
    name: 'Cloud architecture',
    category: 'systems',
    kind: 'architecture',
    use: 'Services, servers and databases and how they connect.',
    hint: 'Declare groups and services with built-in icons (cloud, database, disk, internet, server), then edges like a:R --> L:b.',
    code: `architecture-beta
    group app(cloud)[Toolkit]
    service web(internet)[Browser]
    service worker(server)[Worker] in app
    service sheets(database)[Google Sheets] in app
    web:R --> L:worker
    worker:R --> L:sheets`
  }
];
