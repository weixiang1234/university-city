// District stories. Use date (YYYY, YYYY-MM or YYYY-MM-DD), or academicYear (YYYY/YY) for archive order.
// Each landmark matches an ID in city-explorer.js. Optional image, images and url fields are supported.
const districts = {
  "engineering": {
    "no": "01",
    "title": "Engineering Quarter",
    "summary": "Humanoid research, embodied AI competition, biomedical sensing, student robotics and hands-on electronics.",
    "badge": "10 stories",
    "stories": [
      {
        "title": "Unitree G1 — Multimodal HRI",
        "status": "AY2026/27 · Research in progress",
        "description": "Final-year research on multimodal RGB-D and audio perception for human–robot interaction on Unitree G1. The project explores human behaviour recognition from the robot’s perspective. A detailed case study will follow when the research is ready to share.",
        "landmark": "g1-tower",
        "images": [
          {
            "src": "assets/photos/fyp-perception-simulation.webp",
            "alt": "Simulation frames comparing human masks with pose detection outcomes.",
            "caption": "Simulation · examples of pose detection and failure"
          },
          {
            "src": "assets/photos/fyp-perception.webp",
            "alt": "Early perception demonstration showing human pose landmarks and face detection."
          }
        ],
        "academicYear": "2026/27"
      },
      {
        "title": "National Robotics Programme — Embodied AI Challenge",
        "status": "AY2026/27 · In progress",
        "description": "A team robotics challenge exploring embodied AI and manipulation. I lead the team; the public story will cover our approach, collaboration and lessons when appropriate to share.",
        "image": "assets/photos/embodied-ai-competition.webp",
        "imageAlt": "Simulated robotic manipulation environment for the embodied AI competition.",
        "landmark": "robotics-arena",
        "date": "2026-12"
      },
      {
        "title": "Thermal Capsule Endoscope Project",
        "status": "Jan 2026 – present · Embedded systems & firmware",
        "description": "A collaborative NTU DARE Lab and NTU EEE project developing a low-power multimodal sensing platform for biomedical applications. My work includes embedded C firmware on the Nordic nRF52833 with Zephyr RTOS and nRF Connect SDK, MLX90642 thermal and ICM-20948 inertial sensor integration over I²C, motion-based decision logic, System ON sleep/wake behaviour and hardware bring-up.",
        "landmark": "embedded-lab",
        "images": [
          {
            "src": "assets/photos/thermal-capsule-prototype.webp",
            "alt": "Development board connected to the thermal capsule prototype.",
            "caption": "Thermal capsule · hardware development"
          }
        ],
        "date": "2026-01"
      },
      {
        "title": "Mecatron RobotX 2026",
        "status": "AY2026/27 · Electrical team & video production",
        "description": "Participated in Mecatron RobotX as a member of the electrical team and contributed as a video editor to the RobotX 2026 team introduction video.",
        "landmark": "robotx-lab",
        "url": "https://youtu.be/VD6ZAlBN13w?si=SgMk6pyIcsTfSrUe",
        "linkLabel": "Watch the RobotX 2026 team video ↗",
        "images": [
          {
            "src": "assets/photos/2026-mecatron-robotx-hardware.webp",
            "alt": "Team members transporting RobotX equipment.",
            "caption": "RobotX · team hardware activities"
          },
          {
            "src": "assets/photos/2026-robotx-team-video.webp",
            "alt": "Screenshot of the Mecatron RobotX 2026 team introduction video."
          }
        ],
        "academicYear": "2026/27"
      },
      {
        "title": "EE2073 — Electronics Laboratory",
        "status": "AY2024/25 · NTU coursework",
        "description": "Hands-on electronics laboratory work, including breadboard circuit testing and oscilloscope measurements.",
        "image": "assets/photos/ee2073-lab.webp",
        "imageAlt": "Breadboard electronics and oscilloscope measurements in the EE2073 laboratory.",
        "landmark": "electronics-workshop",
        "academicYear": "2024/25"
      },
      {
        "title": "EE2104 — Laboratory",
        "status": "AY2024/25 · NTU coursework",
        "description": "Hands-on circuit assembly and measurement using breadboards, oscilloscopes and other laboratory instruments.",
        "image": "assets/photos/ee2104-lab.webp",
        "imageAlt": "Digital electronics laboratory circuit with breadboards and test instruments.",
        "landmark": "electronics-workshop",
        "academicYear": "2024/25"
      },
      {
        "title": "EE2071 — Laboratory",
        "status": "AY2023/24 · NTU coursework",
        "description": "Laboratory measurements and circuit response observed using an oscilloscope.",
        "landmark": "electronics-workshop",
        "image": "assets/photos/ee2071-lab.webp",
        "imageAlt": "Oscilloscope displaying measured electrical waveforms in the EE2071 laboratory.",
        "academicYear": "2023/24"
      },
      {
        "title": "EE3180 DIP — Portable Emotion Recognition",
        "status": "AY2025/26 · Design & Innovation Project",
        "description": "A portable emotion recognition system combining a wearable camera setup, Raspberry Pi and thermal sensing. The photographs show the hardware prototype and wearable demonstration. Detailed design and evaluation results can be added later.",
        "landmark": "electronics-workshop",
        "images": [
          {
            "src": "assets/photos/ee3180-dip-portable-emotion-hardware.webp",
            "alt": "Wearable camera mount, Raspberry Pi and prototype components.",
            "caption": "Portable emotion recognition · hardware prototype"
          },
          {
            "src": "assets/photos/ee3180-dip-portable-emotion-demo.webp",
            "alt": "Wearable prototype being demonstrated in the laboratory.",
            "caption": "Portable emotion recognition · wearable demonstration"
          }
        ],
        "academicYear": "2025/26"
      },
      {
        "title": "EE1102 — Laboratory",
        "status": "AY2023/24 · NTU coursework",
        "description": "Hands-on introductory electronics laboratory work, including building and testing circuits on breadboards.",
        "landmark": "electronics-workshop",
        "academicYear": "2023/24",
        "image": "assets/photos/ee1102-lab.webp",
        "imageAlt": "Breadboard circuit connected to a prototyping board and numerical display."
      },
      {
        "title": "EE2101 — Laboratory",
        "status": "AY2024/25 · NTU coursework",
        "description": "Laboratory measurements of electrical waveforms and transient responses using an oscilloscope.",
        "landmark": "electronics-workshop",
        "academicYear": "2024/25",
        "image": "assets/photos/ee2101-lab.webp",
        "imageAlt": "Oscilloscope showing oscillatory transient responses to a square-wave input."
      }
    ]
  },
  "innovation": {
    "no": "02",
    "title": "Innovation Avenue",
    "summary": "Two NTU PEAK experiences: Singtel team champion and two individual awards from the Tan Tock Seng Hospital programme.",
    "badge": "2 stories",
    "stories": [
      {
        "title": "NTU PEAK × Singtel",
        "status": "AY2025/26 · Champion",
        "description": "Our team developed and pitched a business concept during the Signal Quest challenge. I helped develop the idea, build a prototype, coordinate presentation preparation and deliver the pitch. Our Networks Team received the Best Ideation Team Award (Champion). The NTU PEAK Certificate of Recognition is dated 23 July 2026.",
        "images": [
          {
            "src": "assets/photos/2026-peak-singtel.webp",
            "alt": "NTU PEAK Singtel team with certificates beneath the Best Ideation Team Award Champion screen.",
            "caption": "NTU PEAK Singtel team with certificates beneath the Best Ideation Team Award Champion screen."
          },
          {
            "src": "assets/photos/2026-peak-singtel-certificate.webp",
            "alt": "NTU PEAK participation certificate dated 23 July 2026, with the Best Ideation Team Award Champion announcement.",
            "caption": "Certificate of Recognition · 23 July 2026"
          },
          {
            "src": "assets/photos/2026-peak-singtel-team-visit.webp",
            "alt": "NTU PEAK team at the Singtel office.",
            "caption": "Team visit · NTU PEAK × Singtel"
          }
        ],
        "landmark": "singtel-hub",
        "date": "2026-07-23"
      },
      {
        "title": "NTU PEAK × Tan Tock Seng Hospital",
        "status": "AY2026/27 · Two individual awards",
        "description": "A multidisciplinary collaboration that broadened my understanding of stakeholder needs, teamwork and problem-solving beyond a purely engineering context. Received the Most Promising Leader Award and Best Collaborator Award on 2 October 2026.",
        "images": [
          {
            "src": "assets/photos/2026-peak-ttsh.webp",
            "alt": "Group photograph from the NTU PEAK Tan Tock Seng Hospital experience.",
            "caption": "Group photograph from the NTU PEAK Tan Tock Seng Hospital experience."
          },
          {
            "src": "assets/photos/2026-peak-ttsh-awards.webp",
            "alt": "Most Promising Leader Award and Best Collaborator Award certificates, dated 2 October 2026.",
            "caption": "Most Promising Leader Award · Best Collaborator Award · 2 October 2026"
          },
          {
            "src": "assets/photos/2026-peak-ttsh-team-gathering.webp",
            "alt": "NTU PEAK TTSH team gathered around a table.",
            "caption": "Team gathering · NTU PEAK × TTSH"
          }
        ],
        "landmark": "ttsh-hub",
        "date": "2026-10-02"
      }
    ]
  },
  "industry": {
    "no": "03",
    "title": "Industry Dock",
    "summary": "Semiconductor manufacturing, wireless research and undergraduate teaching — practical experience in industry, research and laboratory education.",
    "badge": "3 stories",
    "stories": [
      {
        "title": "Micron Technology — Process & Equipment Engineering Intern",
        "status": "January–May 2026",
        "description": "Supported qualification and validation of an Automated Kitting System (AKS) in semiconductor manufacturing. Assisted with system verification, API/X-ray validation, data review and SOP development, contributed to FMEA and improvement discussions, and coordinated testing and implementation activities with engineers, technicians and stakeholders.",
        "image": "assets/photos/2026-micron-supervisor.webp",
        "imageAlt": "Photograph with my internship supervisor at Micron.",
        "landmark": "micron-centre",
        "date": "2026-01"
      },
      {
        "title": "Student Research Assistant — 5G/RF Measurements",
        "status": "Jul – Aug 2026",
        "description": "Supported a DSO–NTU EEE collaborative research project on 5G gNB base-station localization. Conducted outdoor field measurements using USRP and spectrum-analysis equipment, supported data collection and preliminary analysis, and gained practical experience with RF measurement and field-testing procedures.",
        "image": "assets/photos/2026-5g-field-measurements.webp",
        "imageAlt": "Outdoor radio-frequency measurement equipment used during the research assistant experience.",
        "landmark": "research-teaching",
        "date": "2026-07"
      },
      {
        "title": "Undergraduate Laboratory Assistant",
        "status": "Sep – Nov 2026",
        "description": "Supported practical laboratory sessions and student learning for EE2103 Semiconductor Fundamentals and EE3101 Engineering Electromagnetics.",
        "landmark": "research-teaching",
        "images": [
          {
            "src": "assets/photos/2026-laboratory-assistant.webp",
            "alt": "Undergraduate electronics laboratory with students and measurement equipment.",
            "caption": "Undergraduate laboratory sessions"
          }
        ],
        "date": "2026-09"
      }
    ]
  },
  "memories": {
    "no": "04",
    "title": "Memory Gardens",
    "summary": "Friendships, trips, birthdays and celebrations — including the LML friend group and moments shared throughout university.",
    "badge": "16 stories",
    "stories": [
      {
        "title": "Birthday with friends",
        "status": "November 2023",
        "description": "A birthday gathering with university friends.",
        "image": "assets/photos/2023-birthday.webp",
        "imageAlt": "Group photograph with friends during the 2023 birthday gathering.",
        "landmark": "friendship-garden",
        "date": "2023-11"
      },
      {
        "title": "Bentong, Malaysia",
        "status": "December 2023 · Friends trip",
        "description": "A trip to Bentong with friends during the December break.",
        "image": "assets/photos/2023-12-bentong.webp",
        "imageAlt": "Friends gathered around a table during the Bentong trip.",
        "landmark": "travel-pavilion",
        "date": "2023-12"
      },
      {
        "title": "Chinese New Year with friends",
        "status": "2024",
        "description": "Celebrating Chinese New Year together.",
        "image": "assets/photos/2024-chinese-new-year.webp",
        "imageAlt": "Friends gathered together for Chinese New Year 2024.",
        "landmark": "friendship-garden",
        "date": "2024",
        "sortHint": "2024-02"
      },
      {
        "title": "Mersing, Malaysia",
        "status": "May 2024 · Friends trip",
        "description": "A trip to Mersing with friends, captured in a group photograph by the sea.",
        "image": "assets/photos/2024-05-mersing.webp",
        "imageAlt": "Group photograph by the sea during the Mersing trip.",
        "landmark": "travel-pavilion",
        "date": "2024-05"
      },
      {
        "title": "Birthday with friends",
        "status": "November 2024",
        "description": "Another birthday gathering with friends.",
        "image": "assets/photos/2024-birthday.webp",
        "imageAlt": "Group photograph with friends during the 2024 birthday gathering.",
        "landmark": "friendship-garden",
        "date": "2024-11"
      },
      {
        "title": "Johor Bahru, Malaysia",
        "status": "October 2024 · Friends trip",
        "description": "A trip to Johor Bahru with university friends, including a meal together.",
        "image": "assets/photos/2024-10-johor-bahru.webp",
        "imageAlt": "Friends sharing a meal during the Johor Bahru trip.",
        "landmark": "travel-pavilion",
        "date": "2024-10"
      },
      {
        "title": "Vietnam",
        "status": "December 2024 · Friends trip",
        "description": "A group trip to Vietnam during the December break.",
        "image": "assets/photos/2024-12-vietnam.webp",
        "imageAlt": "Group photograph at the airport before the Vietnam trip.",
        "landmark": "travel-pavilion",
        "date": "2024-12"
      },
      {
        "title": "Kukup, Malaysia",
        "status": "June 2025 · Friends trip",
        "description": "A trip to Kukup with friends, including a meal together by the water.",
        "image": "assets/photos/2025-06-kukup.webp",
        "imageAlt": "Friends sharing a meal by the water during the Kukup trip.",
        "landmark": "travel-pavilion",
        "date": "2025-06"
      },
      {
        "title": "China",
        "status": "January 2026 · Friends trip",
        "description": "A trip to China with friends, including an evening by the Shanghai skyline.",
        "image": "assets/photos/2026-01-china.webp",
        "imageAlt": "Friends together in front of the illuminated Shanghai skyline during the China trip.",
        "landmark": "travel-pavilion",
        "date": "2026-01"
      },
      {
        "title": "Malacca, Malaysia",
        "status": "October 2023 · Friends trip",
        "description": "A trip to Malacca with university friends.",
        "landmark": "travel-pavilion",
        "image": "assets/photos/2023-10-malacca.webp",
        "imageAlt": "Group photograph of friends during the Malacca trip.",
        "date": "2023-10"
      },
      {
        "title": "Christmas gift exchange with friends",
        "status": "January 2025",
        "description": "A belated Christmas gift exchange with friends in January 2025.",
        "landmark": "friendship-garden",
        "images": [
          {
            "src": "assets/photos/2025-01-christmas-gift-exchange.webp",
            "alt": "Friends together holding gifts at a Christmas gift exchange."
          }
        ],
        "date": "2025-01"
      },
      {
        "title": "Birthday with friends — 2025",
        "status": "November 2025",
        "description": "A birthday gathering with friends.",
        "landmark": "friendship-garden",
        "images": [
          {
            "src": "assets/photos/2025-11-birthday.webp",
            "alt": "Friends gathered together in a room for the 2025 birthday celebration."
          }
        ],
        "date": "2025-11"
      },
      {
        "title": "Johor Bahru, Malaysia — September 2025",
        "status": "September 2025 · Friends trip",
        "description": "Another trip to Johor Bahru with friends, sharing a meal together.",
        "landmark": "travel-pavilion",
        "images": [
          {
            "src": "assets/photos/2025-09-johor-bahru.webp",
            "alt": "Friends sharing a meal at a restaurant during the September 2025 Johor Bahru trip."
          }
        ],
        "date": "2025-09"
      },
      {
        "title": "AMCISA Orientation Camp — 2024 memories",
        "status": "August 2024",
        "description": "A friendship memory from the AMCISA Orientation Camp, separate from my programmer role in Campus Commons.",
        "landmark": "friendship-garden",
        "images": [
          {
            "src": "assets/photos/2024-08-amcisa-friendship.webp",
            "alt": "Friends together at the August 2024 AMCISA Orientation Camp."
          }
        ],
        "date": "2024-08"
      },
      {
        "title": "LML — First anniversary",
        "status": "April 2024",
        "description": "Celebrating the first anniversary of LML, our university friend group.",
        "landmark": "friendship-garden",
        "images": [
          {
            "src": "assets/photos/lml-first-anniversary.webp",
            "alt": "LML friends celebrating their first anniversary together."
          }
        ],
        "date": "2024-04"
      },
      {
        "title": "AMCISA Orientation Camp — 2025 memories",
        "status": "August 2025",
        "description": "A group memory from the AMCISA Orientation Camp in August 2025.",
        "landmark": "friendship-garden",
        "images": [
          {
            "src": "assets/photos/2025-08-amcisa-friendship.webp",
            "alt": "Friends together at sunset during the August 2025 AMCISA Orientation Camp."
          }
        ],
        "date": "2025-08"
      }
    ]
  },
  "milestones": {
    "no": "05",
    "title": "Milestone Plaza",
    "summary": "Three consecutive Dean’s Lists, student leadership, competitions and graduation. CGPA 4.88/5.00 as of August 2026; First Class Honours expected, not yet awarded.",
    "badge": "7 stories",
    "stories": [
      {
        "title": "NTU Biodiversity Week 2025 — Chairperson",
        "status": "NBW 2025 · Chairperson (Aug 2024 – Aug 2025)",
        "description": "As chairperson of NTU Biodiversity Week 2025 (Aug 2024 – Aug 2025), I led a team of 15 members to plan and organize the flagship environmental event, engaging over 600 members of the NTU community. The programme included the 10–14 March exhibition, 11–12 March festival, 14 March AdveNTUre Nature Walk and NBW Snap Challenge. I previously served as a subcommittee member in AY2023/24. This gallery documents the chairperson chapter.",
        "landmark": "leadership-plaza",
        "date": "2025-03-10",
        "images": [
          {
            "src": "assets/photos/nbw-chairperson-team.webp",
            "alt": "NTU Biodiversity Week chairperson and team at a committee meeting.",
            "caption": "Chairperson chapter · team and subcommittee meeting"
          },
          {
            "src": "assets/photos/2025-nbw-exhibition-event.webp",
            "alt": "Biodiversity Week event booths in the campus atrium.",
            "caption": "Biodiversity Week 2025 · event activities"
          },
          {
            "src": "assets/photos/2025-nbw-exhibition-poster.webp",
            "alt": "NTU Biodiversity Week exhibition poster, 10–14 March 2025.",
            "caption": "Exhibition · 10–14 March 2025"
          },
          {
            "src": "assets/photos/2025-nbw-festival-poster.webp",
            "alt": "NTU Biodiversity Week festival poster, 11–12 March 2025.",
            "caption": "Festival · 11–12 March 2025"
          },
          {
            "src": "assets/photos/2025-nbw-nature-walk-poster.webp",
            "alt": "AdveNTUre Nature Walk poster, 14 March 2025.",
            "caption": "AdveNTUre Nature Walk · 14 March 2025 · archived registration poster"
          },
          {
            "src": "assets/photos/2025-nbw-snap-challenge-poster.webp",
            "alt": "NBW Snap Challenge poster for the 2025 programme.",
            "caption": "NBW Snap Challenge · original poster contains an apparent year typo in its timeline; archived as supplied."
          }
        ]
      },
      {
        "title": "Escendo 2024",
        "status": "January 2024 · Finalist",
        "description": "Reached the finalist stage of Escendo 2024. This photograph captures the prototype development; project details will be added later.",
        "image": "assets/photos/escendo-2024.webp",
        "imageAlt": "Electronics prototype on a workbench during Escendo.",
        "landmark": "leadership-plaza",
        "date": "2024-01"
      },
      {
        "title": "Graduation",
        "status": "Expected 2027",
        "description": "The final landmark of the university chapter. This story will be completed after graduation.",
        "landmark": "graduation-landmark",
        "date": "2027"
      },
      {
        "title": "Dean’s List — AY2023/24",
        "status": "Academic recognition · AY2023/24",
        "description": "Recognized by NTU College of Engineering for academic performance in Electrical & Electronic Engineering in AY2023/24. Letter issued 9 September 2024.",
        "landmark": "recognition-monument",
        "image": "assets/photos/2024-deans-list-ay2023-24.webp",
        "imageAlt": "Dean’s List letter for AY2023/24, dated 9 September 2024.",
        "date": "2024-09-09"
      },
      {
        "title": "Dean’s List — AY2024/25",
        "status": "Academic recognition · AY2024/25",
        "description": "Recognized by NTU College of Engineering for academic performance in Electrical & Electronic Engineering in AY2024/25. Letter issued 27 August 2025.",
        "landmark": "recognition-monument",
        "image": "assets/photos/2025-deans-list-ay2024-25.webp",
        "imageAlt": "Dean’s List letter for AY2024/25, dated 27 August 2025.",
        "date": "2025-08-27"
      },
      {
        "title": "Dean’s List — AY2025/26",
        "status": "Academic recognition · AY2025/26",
        "description": "Recognized by NTU College of Engineering for academic performance in Electrical & Electronic Engineering in AY2025/26. Letter issued 8 September 2026.",
        "landmark": "recognition-monument",
        "image": "assets/photos/2026-deans-list-ay2025-26.webp",
        "imageAlt": "Dean’s List letter for AY2025/26, dated 8 September 2026.",
        "date": "2026-09-08"
      },
      {
        "title": "NTU Biodiversity Week 2024 — Subcommittee",
        "status": "March 2024 · Subcommittee member",
        "description": "As a subcommittee member of Earthlink NTU’s Biodiversity Week, I hosted a terrarium workshop where participants created their own miniature ecosystems and learned about ecosystems and sustainability. This experience preceded my chairperson role for NBW 2025.",
        "landmark": "leadership-plaza",
        "date": "2024-03",
        "image": "assets/photos/2024-03-nbw-terrarium-workshop.webp",
        "imageAlt": "Participants assembling small terrariums during the March 2024 workshop."
      }
    ]
  },
  "projects": {
    "no": "06",
    "title": "Maker District",
    "summary": "Independent experiments in game AI, control and machine learning — projects built outside formal university work.",
    "stories": [
      {
        "title": "Autonomous Flappy Bird",
        "status": "Nov–Dec 2026 · Self project",
        "description": "An autonomous Flappy Bird controller using model predictive control (MPC). At each simulation step it evaluates nine candidate action sequences over a 30-step horizon, checks collision feasibility, executes the first action and replans. The GIF shows actual gameplay and the selected prediction.",
        "landmark": "game-studio",
        "date": "2026-11",
        "url": "https://github.com/weixiang1234/flappy-bird-ai",
        "linkLabel": "View the public Flappy Bird AI project ↗",
        "image": "assets/photos/flappy-bird-ai-gameplay.gif",
        "imageAlt": "Original animated Flappy Bird AI demonstration showing the model predictive controller and predicted trajectory."
      },
      {
        "title": "Autonomous Snake",
        "status": "November 2026 · Self project",
        "description": "An autonomous Snake-playing agent trained using deep Q-learning (DQN). Its neural network is implemented from scratch in NumPy. Optional short-horizon safety lookahead complements the learned policy. The original gameplay demonstration shows the neural network activations and action Q-values.",
        "landmark": "ai-workshop",
        "date": "2026-11",
        "url": "https://github.com/weixiang1234/neural-network-snake-game",
        "linkLabel": "View the public Neural Network Snake AI project ↗",
        "image": "assets/photos/autonomous-snake-demo.gif",
        "imageAlt": "Original animated Snake AI gameplay with neural network activations, action Q-values and safety lookahead."
      }
    ],
    "badge": "2 stories"
  },
  "campus": {
    "no": "07",
    "title": "Campus Commons",
    "summary": "Student assistance, facilitation and community involvement — contributing to the people and events that shape university life.",
    "stories": [
      {
        "title": "Dyson-MAE Innoquest Workshop",
        "status": "March 2024 · Facilitator",
        "description": "Participated as a workshop facilitator. The photo shows a smart air-conditioning concept and an Arduino-based prototype.",
        "image": "assets/photos/dyson-mae-innoquest.webp",
        "imageAlt": "Arduino prototype and smart air-conditioning concept displayed at the workshop.",
        "landmark": "facilitation-hall",
        "date": "2024-03"
      },
      {
        "title": "NTU Convocation 2024",
        "status": "July 2024 · Student assistant",
        "description": "A student assistant experience supporting NTU Convocation 2024.",
        "image": "assets/photos/2024-convocation-student-assistant.webp",
        "imageAlt": "Group photograph of student assistants at convocation.",
        "landmark": "campus-services",
        "date": "2024-07"
      },
      {
        "title": "National Cash Flow Competition 2026",
        "status": "March 2026 · Facilitator",
        "description": "Supported the National Cash Flow Competition 2026 as a facilitator.",
        "image": "assets/photos/national-cash-flow-competition.webp",
        "imageAlt": "National Cash Flow Competition event venue and facilitator workstation.",
        "landmark": "facilitation-hall",
        "date": "2026-03"
      },
      {
        "title": "Enitio Tech 2026",
        "status": "June–July 2026 · Subcommittee",
        "description": "Contributed as a subcommittee member to Enitio Tech 2026.",
        "image": "assets/photos/2026-enitio-tech.webp",
        "imageAlt": "Electronics and prototype setups from Enitio Tech 2026.",
        "landmark": "community-centre",
        "date": "2026-06"
      },
      {
        "title": "AMCISA Orientation Camp 2024",
        "status": "August 2024 · Programmer",
        "description": "Contributed to the AMCISA Orientation Camp in 2024 as a programmer.",
        "image": "assets/photos/amcisa-orientation-camp.webp",
        "imageAlt": "Group activities during the AMCISA orientation camp.",
        "landmark": "community-centre",
        "date": "2024-08"
      },
      {
        "title": "AMCISA × MSA Sports Day",
        "status": "March 2024 · Secretary",
        "description": "Served as secretary for the joint AMCISA × MSA Sports Day in 2024.",
        "image": "assets/photos/2024-amcisa-msa-sports-day.webp",
        "imageAlt": "Participants during the AMCISA × MSA Sports Day 2024.",
        "landmark": "community-centre",
        "date": "2024-03"
      },
      {
        "title": "NTU Career Fair 2024",
        "status": "January 2024 · Student assistant",
        "description": "Supported the NTU Career Fair as a student assistant.",
        "landmark": "campus-services",
        "image": "assets/photos/2024-01-career-fair.webp",
        "imageAlt": "Photograph taken during the career fair student assistant experience.",
        "date": "2024-01"
      },
      {
        "title": "NTU Open House 2024",
        "status": "March 2024 · Student assistant",
        "description": "Supported NTU Open House as a Year 1 Electrical & Electronic Engineering student assistant.",
        "landmark": "campus-services",
        "image": "assets/photos/2024-03-ntu-open-house.webp",
        "imageAlt": "NTU Open House 2024 student assistant name badge.",
        "date": "2024-03"
      },
      {
        "title": "One Arena 2024",
        "status": "June 2024 · Facilitator & emcee",
        "description": "Contributed to One Arena 2024 as a facilitator and emcee.",
        "landmark": "facilitation-hall",
        "images": [
          {
            "src": "assets/photos/2024-one-arena-facilitator.webp",
            "alt": "Robot and cup arrangement at One Arena 2024.",
            "caption": "One Arena · facilitation"
          },
          {
            "src": "assets/photos/2024-one-arena-emcee.webp",
            "alt": "Auditorium during the One Arena 2024 event.",
            "caption": "One Arena · emcee experience"
          }
        ],
        "date": "2024-06"
      },
      {
        "title": "World Rotaract Week 2025",
        "status": "February 2025 · Subcommittee",
        "description": "Contributed as a subcommittee member to World Rotaract Week.",
        "landmark": "community-centre",
        "image": "assets/photos/world-rotaract-week.webp",
        "imageAlt": "World Rotaract Week exhibition booths and event activities.",
        "date": "2025-02"
      },
      {
        "title": "Nanyang Crescent Hall — Student Assistant",
        "status": "May – July 2025 · Student assistant",
        "description": "Served as a student assistant at Nanyang Crescent Hall.",
        "landmark": "campus-services",
        "date": "2025-05",
        "images": [
          {
            "src": "assets/photos/2025-nanyang-crescent-hall.webp",
            "alt": "Gloved hand marking fabric during a student assistant task.",
            "caption": "Nanyang Crescent Hall · May–July 2025"
          }
        ]
      },
      {
        "title": "Mecatron YYSS Training Workshop",
        "status": "June 2026 · Facilitator",
        "description": "Supported the Mecatron YYSS Training Workshop as a facilitator.",
        "landmark": "facilitation-hall",
        "date": "2026-06",
        "images": [
          {
            "src": "assets/photos/2026-06-yyss-training.webp",
            "alt": "Workshop participants working on a small prototype.",
            "caption": "YYSS Training Workshop · June 2026"
          }
        ]
      }
    ],
    "badge": "12 stories"
  }
};
