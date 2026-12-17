# Notes on This Draft

> This draft was prepared from the project decisions recorded in the team's planning sessions and in the project repository (github.com/ChadBojelador/batstateu_voting_system). Items marked **Confirmed** were decided by the team. Items marked **Proposed** are design defaults the team has not yet approved. Blank lines (__________) mark information that is not available yet. No interview, survey, cost, schedule, or test data has been invented.

> **Chapter 8 (System Testing).** The template's SDLC table marks Stage 8 as "EXCLUDED", and the Chapter 8 heading says "DO NOT FILL THIS CHAPTER". However, the Table of Contents still lists Sections 8.1 to 8.5, and the Grading Rubric still gives Chapter 8 eight (8) points. Following the explicit instruction in the chapter heading, Chapter 8 is left unfilled. The group should confirm with Dr. Hernandez whether the 8 rubric points are removed or moved to other chapters.

> **Naming.** The planning documents in the repository use "OSA" (Office of Student Affairs). This document uses the client name given for this project, **Office of Student Affairs and Services (OSAS)**, everywhere. The repository documents should be updated to match.

> **Diagrams (Miro).** All figures are on the Miro board "Group 4 – SAD Part 2 Diagrams": https://miro.com/app/board/uXjVEHeGj88=/ . Each frame is named after its chapter and figure. Figures 4 to 17 and 19 are drawn. Figure 1 (schedule) and Figure 3 (fishbone) are skeletons with blanks; Figure 2 (As-Is), Figure 18 (user journey), and the Chapter 7 methodology model are empty placeholders. Export each frame as an image and paste it into the matching box in this document.

# Chapter 1. Project Planning and Initiation

This stage defines the problem, sets the objectives and boundaries of the project, and checks whether the proposed system is worth building.

## 1.1 Project Background

Batangas State University – The National Engineering University, Alangilan Campus, has many student organizations. Some serve the whole campus, while others are attached to a single college (department) or to a single academic program. These organizations hold elections for their officers, plan and run events, and send letters, such as activity proposals and requests, to university offices for approval. The Office of Student Affairs and Services (OSAS) oversees student organizations on the campus.

The project team identified three needs for these organizations: (1) election voting for student organizations, including campus-wide student council elections; (2) management of the different organizations and their events; and (3) tracking of the letters that organizations send for approval. The team estimates that the platform will serve more than 30,000 users on the campus. Details of how elections, events, and letters are handled today have not yet been documented (see Section 2.3).

This project proposes __________ (System Title), a web-based election, candidacy, organization, event, and letter tracking platform for student organizations of BatStateU Alangilan under OSAS.

## 1.2 Statement of the Problem

> The template requires each specific problem to come from Part 1, Section 4, with measurable evidence. No Part 1 evidence for this system has been documented yet, so the problem statements and measures below are left blank. The "Need Area" column lists only the needs the team has already identified, so that each problem can be written against them once evidence is gathered.

**General Problem:** __________

**Specific Problems:**

Table 1. Specific problems of the current system

| No. | Need Area (identified by the team) | Specific Problem (with measure, from evidence) | Evidence Source |
|---|---|---|---|
| 1 | Election voting for student organizations | __________ | __________ |
| 2 | Qualification of candidates (department and program organizations, student council) | __________ | __________ |
| 3 | Management of organizations and their events | __________ | __________ |
| 4 | Tracking of letters sent for approval | __________ | __________ |
| 5 | __________ | __________ | __________ |

## 1.3 Objectives of the Study

**General Objective:** To design and develop __________ (System Title), a web-based election, candidacy, organization, event, and letter tracking platform for the student organizations of BatStateU Alangilan under the Office of Student Affairs and Services, within __________ (time frame).

Table 2 links each specific objective to its need area in Table 1.

Table 2. Specific objectives

| No. | Need Area | Specific Objective |
|---|---|---|
| 1 | Election voting | To develop an election and voting module that allows each eligible student to cast exactly one secret ballot per election during the student's department voting slot or the catch-up window, and that publishes results only after certification |
| 2 | Qualification of candidates | To develop a candidacy module that checks every applicant against the eligibility rules of the position (affiliation, enrollment, year level, prior officer service, grades, sanctions) before the applicant becomes an official candidate |
| 3 | Organizations and events | To develop organization and event modules that keep official records of organizations, officers, and members, and that track events from proposal to post-event report |
| 4 | Letter tracking | To develop a letter tracking module that routes each letter through the required offices, shows its current location, and flags letters that stay too long at one office |
| 5 | Load | To design the voting process so that it can serve more than 30,000 users, with the measurable targets stated in NFR-01 and NFR-02 |
| 6 | (Evaluation) | To evaluate the system with ISO/IEC 25010 criteria — **pending confirmation, because Chapter 8 is marked excluded** |

## 1.4 Scope and Limitations

Table 3 lists what the system will and will not cover. The "Not Included" items were options the team considered and did not select for the first release.

Table 3. Scope and limitations

| Scope (Included) | Limitations (Not Included in This Release) |
|---|---|
| Sign-in for university users and role-based access (Student, Org Officer, Org Adviser, Signatory, COMELEC, OSAS Admin, Student Council viewer) | Term limits for candidates (not selected by the team) |
| Student data from the University Student API (department, program, year level, enrollment status) | Minimum membership length before filing a candidacy (not selected) |
| Organization registry with campus, department, or program affiliation; officers (with history) and members | Emergency pause of voting (not selected) |
| Events: on-campus, off-campus/overnight, online, and with-fees events; QR attendance; post-event reports | Limiting a voter to one device session (not selected) |
| Letter tracking with routing templates, conditional steps, approval stamp, overdue flags, and escalation | Automatic removal of officer access at the end of a term (not selected) |
| Candidacy: filing periods, eligibility rules, Certificate of Grades upload, party lists, review, protests, and appeals | Timed deletion of uploaded documents (not selected) |
| Elections: program, department, organization, and campus-wide student council elections; department voting slots; email one-time code before voting; secret ballot; receipt verification; certification; public results | Liquidation report after events with fees (not selected; to be confirmed) |
| Role dashboards for students, officers, signatories, COMELEC, OSAS, and the student council | Membership fees ledger and accomplishment reports (not yet decided) |

## 1.5 Significance of the Study

**Office of Student Affairs and Services (OSAS):** gains one place to see organizations, letters, events, and elections across the campus, and is alerted when a letter has been waiting too long at an office.

**Student organizations and their officers:** can submit letters, see where each letter is, plan events, and run their elections in one system.

**Org advisers and signatories:** receive the letters waiting for their action in one inbox, with the full history of each letter.

**Election committees (COMELEC):** can check candidates against fixed eligibility rules, monitor turnout, and certify results inside the system.

**Students:** can vote from their own devices, confirm that their ballot was counted, and apply as candidates with an immediate eligibility check.

**Future researchers:** can use this study as a reference for campus election and student organization management systems.

**The project team:** applies the full SDLC to a large-scale, multi-role system.

## 1.6 Definition of Terms

Table 4. Definition of terms

| Term | Definition (as used in this study) |
|---|---|
| Affiliation | Whether an organization belongs to the whole campus, one department (college), or one program. It decides who may join, run, and vote. |
| Ballot lock | The point when the approved candidate list and the voter list are frozen, just before voting opens |
| Campaign freeze | The rule that candidate pages and party lists cannot be edited once voting opens |
| Catch-up window | A final voting period, after all department slots, for students who have not yet voted |
| Certificate of Candidacy (COC) | A student's application to run for a position in an election |
| Certificate of Grades (COG) | The grade document a candidate uploads to prove that no grade is below 3.00 in the previous semester |
| COMELEC | The election committee for a specific election |
| Conditional step | An office added automatically to a letter's route because of the letter's content, for example Finance when there is a budget |
| Department voting slot | The scheduled period during which students of one department may vote in a campus-wide election |
| One-time code (OTP) | A short code sent to the user's university email that must be entered before a sensitive action, such as voting |
| OSAS | Office of Student Affairs and Services |
| Party list | An optional group of candidates who run together in an election |
| Receipt code | A code given to a voter after voting, used to confirm that the ballot was counted without revealing the choices |
| Routing template | The fixed list of offices that a letter type must pass through |
| Signatory | A person who approves, returns, or rejects letters for an office |
| University Student API | The university system that provides students' department, program, year level, and enrollment status |

## 1.7 Feasibility Study

### 1.7.1 Technical Feasibility

The team has proposed a web-based design (see Chapter 6): a React web application, an Express (Node.js) API server, and Supabase (PostgreSQL database, authentication, file storage, and realtime updates). This stack is proposed and has not yet been approved. Its main technical dependency is the University Student API, which the team expects to be available. Its endpoints, data fields, and access method are still unknown. The hardware, software, and internet connection available at OSAS and to student organizations have not been documented.

- Client hardware available: __________
- Client internet connection: __________
- Team's experience with the proposed stack: __________
- University Student API availability and access: __________

### 1.7.2 Operational Feasibility

The system will be used by students, organization officers, advisers, signatories, election committees, and OSAS staff. The planned design is mobile-first because most students are expected to vote on their phones (Proposed). The client's willingness to adopt the system, staff computer skills, and training needs have not been documented.

- Client's willingness to adopt: __________
- Staff and student computer literacy: __________

### 1.7.3 Economic Feasibility (Cost-Benefit Analysis)

> No cost or budget information has been provided, so the cost and benefit tables are blank. The payback period and return on investment cannot be computed yet.

Table 5. Estimated costs

| Cost Item | Type | Amount (PHP) |
|---|---|---|
| Hosting (web application and API servers) | __________ | __________ |
| Database and storage service (proposed: Supabase) | __________ | __________ |
| Transactional email service for one-time codes and notifications | __________ | __________ |
| Domain name | __________ | __________ |
| Development labor | Student project | __________ |
| **Total first-year cost** | | __________ |

Table 6. Estimated benefits

| Benefit | Basis | Annual Value (PHP) |
|---|---|---|
| __________ | __________ | __________ |
| **Total annual benefit** | | __________ |

Payback period = __________. First-year ROI = __________.

### 1.7.4 Schedule Feasibility

Project start date: __________. Target completion date: __________. Client deadline (if any): __________. See Section 1.9.

### 1.7.5 Legal Feasibility

The system will process personal information of students, including names, SR-Codes, department, program, year level, enrollment status, and uploaded grade documents (Certificates of Grades). This information is covered by the Data Privacy Act of 2012 (Republic Act No. 10173). The design includes the following measures: a privacy notice and consent at first sign-in, role-based access, private storage of Certificates of Grades (visible only to the applicant and COMELEC), an append-only audit log, and a secret-ballot database design (see Section 6.7). Whether OSAS has approved the project and the use of student data for this academic project is __________.

### 1.7.6 Feasibility Summary

Table 7. Feasibility summary

| Area | Rating (High / Medium / Low) | Remarks |
|---|---|---|
| Technical | __________ | Depends on access to the University Student API |
| Operational | __________ | Client adoption not yet documented |
| Economic | __________ | No cost data yet |
| Schedule | __________ | No schedule yet |
| Legal | __________ | RA 10173 applies; privacy measures are included in the design |

## 1.8 Project Team and Roles

Table 8. Project team and roles

| Member | Role(s) | Main Responsibilities |
|---|---|---|
| Bojelador, Chad Laurence M. | __________ | __________ |
| Fajarda, Dan Froilan M. | __________ | __________ |
| Ricohermoso, Benson R. | __________ | __________ |

## 1.9 Project Schedule

> No dates have been set. The proposed build order is listed below. The Gantt chart (Figure 1) is a blank frame in the Miro board and will be completed once dates are confirmed.

Table 9. Proposed build phases (order only; dates not yet set)

| Phase | Scope | Depends On | Start | End |
|---|---|---|---|---|
| 1 | Identity and access; organization management | — | __________ | __________ |
| 2 | Letter tracking | 1 | __________ | __________ |
| 3 | Event management | 1, 2 | __________ | __________ |
| 4 | Candidacy management | 1, 2 | __________ | __________ |
| 5 | Election and voting | 4 | __________ | __________ |
| 6 | Hardening: dashboards, PDF exports, load test, security review, mock election | All | __________ | __________ |

Figure 1. Project schedule (Gantt chart) — Miro board, frame "Ch1 – Project Schedule" (dates to be filled)

## 1.10 Risk Management Plan

Table 10 lists the risks that follow from the project decisions. The likelihood and impact ratings are left for the team to assign.

Table 10. Risk management plan

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| The University Student API is not available, or its data fields do not include what the eligibility rules need (for example, expected graduation) | __________ | __________ | Confirm the API contract early; keep a local cache of student data; pause candidacy filing instead of guessing when the API is down |
| Election-day load (more than 30,000 users) overwhelms the system | __________ | __________ | Department voting slots; check eligibility before voting opens; one short database transaction per ballot; load test before go-live (NFR-01, NFR-02) |
| One-time code emails are delayed or marked as spam | __________ | __________ | Use a transactional email service with a queue; configure SPF and DKIM; limit resend attempts |
| Officer history is missing when the first student council election is held, so the "prior officer" rule cannot be checked | __________ | __________ | Encode current and past officers before the first council election (Section 9.3) |
| Requirements change during development | __________ | __________ | Get the requirements signed off (Section 2.9); log changes through a change request form |
| Exact letter routes per letter type are not yet defined | __________ | __________ | Obtain the routes and conditions from OSAS before building the letter module |

# Chapter 2. Requirements Gathering and Analysis

This stage studies the current system and defines what the new system must do.

## 2.1 Stakeholder Analysis

Table 11 lists the stakeholders. The interests come from the roles defined in the team's design. Influence and involvement have not been decided.

Table 11. Stakeholder analysis

| Stakeholder | Role in the System | Interest / Needs | Influence | Involvement |
|---|---|---|---|---|
| Office of Student Affairs and Services (OSAS) | OSAS Admin: accredits organizations, manages letter routes and offices, appoints COMELEC for campus-wide elections, decides appeals, countersigns campus-wide results | Campus-wide view of organizations, letters, events, and elections; alerts on overdue letters | __________ | __________ |
| Students | Vote, apply as candidates, join organizations, attend events, file protests | Easy and secure voting; immediate eligibility check | __________ | __________ |
| Organization officers | Manage their organization, events, and letters | Know where each letter is; meet event reporting deadlines | __________ | __________ |
| Organization advisers | First signatory on the organization's letters; appoint COMELEC for organization elections | Clear inbox of letters to act on | __________ | __________ |
| Signatories (offices on letter routes) | Approve, return, or reject letters | Letters with complete history; fair deadlines | __________ | __________ |
| Election committees (COMELEC) | Set up elections, review candidates, rule on protests, certify results | Fixed eligibility rules; reliable count | __________ | __________ |
| Student council | Read-only view of organizations, events, and election schedules | Campus-wide visibility | __________ | __________ |
| University Student API (external system) | Source of department, program, year level, and enrollment data | — | __________ | __________ |

## 2.2 Requirements Elicitation

> No interviews, observations, document reviews, or surveys have been recorded for this system yet. The requirements in this document come from the project team's planning sessions.

Table 12. Requirements elicitation

| Method | Respondents / Source | Date(s) | Key Findings |
|---|---|---|---|
| Interview | __________ | __________ | __________ |
| Observation | __________ | __________ | __________ |
| Document Analysis | __________ | __________ | __________ |
| Questionnaire / Survey | __________ | __________ | __________ |
| Team planning sessions | Project team (Group 4) | December 3, 2026 | Features, roles, eligibility rules, guardrails, voting schedule, letter routing rules, and event rules recorded in the project repository |

## 2.3 Analysis of the Current System (As-Is)

### 2.3.1 Narrative of the Current Process

> How elections, candidacy filing, events, and letters are handled today has not been documented. This section needs data from OSAS and from student organizations.

Narrative of the current process: __________

### 2.3.2 As-Is Process Diagram

Figure 2. As-Is process diagram — **not started** (needs the current-process narrative in 2.3.1). Miro board, frame "Ch2 – As-Is Process" (empty).

### 2.3.3 PIECES Analysis

Table 13. PIECES analysis

| Category | Problem | Cause | Effect |
|---|---|---|---|
| Performance | __________ | __________ | __________ |
| Information | __________ | __________ | __________ |
| Economics | __________ | __________ | __________ |
| Control | __________ | __________ | __________ |
| Efficiency | __________ | __________ | __________ |
| Service | __________ | __________ | __________ |

### 2.3.4 Root Cause Analysis (Fishbone Diagram)

> The template requires every cause on the fishbone diagram to be backed by evidence (interview, observation, or document). No such evidence has been recorded, so the diagram is a blank skeleton: the head box and the category bones, with no causes. Causes must be added from real findings.

Figure 3. Fishbone diagram skeleton — Miro board, frame "Ch2 – Fishbone Diagram" (causes to be added from evidence)

Table 14. Root cause summary

| Root Cause | Category | Evidence | Addressed By (FR ID) |
|---|---|---|---|
| __________ | __________ | __________ | __________ |
| __________ | __________ | __________ | __________ |
| __________ | __________ | __________ | __________ |

## 2.4 Proposed System Overview (To-Be)

__________ (System Title) is a web-based platform used by students, organization officers, advisers, signatories, election committees, OSAS, and the student council of BatStateU Alangilan. It is one application made of six modules that share one database, plus a shared layer for notifications and the audit log. Each user sees only what their role allows. Students' department, program, year level, and enrollment status come from the University Student API, so the system can automatically decide who may join an organization, run for a position, and vote.

The modules are: (1) **Identity and Access**, (2) **Organization Management**, (3) **Event Management**, (4) **Letter Tracking**, (5) **Candidacy Management**, and (6) **Election and Voting**. The modules depend on each other. An event is approved only when its activity proposal letter is approved. Approved candidates form the ballot. Certified election winners become the next officers of the organization. How the system solves the problems of the current process will be explained once Section 2.3 is completed.

## 2.5 Functional Requirements

Table 15 lists the functional requirements. The Priority column uses MoSCoW. The Source column shows whether the team confirmed the requirement or whether it is a proposed design default that needs approval.

Table 15. Functional requirements

| ID | Requirement | Module | Priority | Source |
|---|---|---|---|---|
| FR-01 | The system shall let users sign in with their university account and shall deny accounts outside the university domain | Identity and Access | Must | Proposed (sign-in method not yet confirmed) |
| FR-02 | The system shall retrieve each student's department, program, year level, and enrollment status from the University Student API | Identity and Access | Must | Confirmed |
| FR-03 | The system shall restrict every function by role and scope (Student, Org Officer, Org Adviser, Signatory, COMELEC, OSAS Admin, Student Council viewer) | Identity and Access | Must | Confirmed |
| FR-04 | The system shall require an email one-time code before a student casts a ballot, and at every sign-in for OSAS, COMELEC, and signatory accounts | Identity and Access | Must | Confirmed |
| FR-05 | The system shall keep a registry of organizations, each with a campus, department, or program affiliation | Organization Management | Must | Confirmed |
| FR-06 | The system shall allow only accredited, active organizations to submit letters, hold events, and run elections | Organization Management | Must | Confirmed |
| FR-07 | The system shall record organization officers with their posts and term dates and keep past terms as history | Organization Management | Must | Confirmed (needed by FR-20) |
| FR-08 | The system shall record organization members; department and program organizations shall accept only students of that department or program | Organization Management | Should | Proposed |
| FR-09 | The system shall let officers create events of type on-campus, off-campus/overnight, online, or with fees, each linked to an activity proposal letter | Event Management | Must | Confirmed |
| FR-10 | The system shall record attendance when an officer scans the student's personal QR code, with manual SR-Code entry as a fallback | Event Management | Must | Confirmed |
| FR-11 | The system shall require a post-event report with a narrative and photos, an attendance sheet generated from check-ins, and evaluation results | Event Management | Must | Confirmed |
| FR-12 | The system shall block an organization from submitting new activity proposals while it has an overdue post-event report | Event Management | Must | Confirmed |
| FR-13 | The system shall let officers submit letters with a PDF attachment and assign each letter a tracking number | Letter Tracking | Must | Confirmed (tracking number format proposed) |
| FR-14 | The system shall route each letter through the offices in the routing template for its letter type and organization level, adding conditional steps automatically (for example, Finance for budgets, Campus Director for off-campus events) | Letter Tracking | Must | Confirmed |
| FR-15 | The system shall let the signatory of the current step approve, return (with remarks), or reject a letter, and shall not allow any step to be skipped | Letter Tracking | Must | Confirmed |
| FR-16 | The system shall add an approval page with each signatory's name, office, and timestamp and a verification QR code to the final PDF of a fully approved letter | Letter Tracking | Must | Confirmed |
| FR-17 | The system shall flag a letter as overdue after 3 working days at one office, remind the signatory daily, and alert the OSAS head after 7 working days; the letter shall keep waiting for the same signatory | Letter Tracking | Must | Confirmed |
| FR-18 | The system shall let COMELEC open a filing period and set, for each position, the number of seats, the eligibility rules, and the required documents | Candidacy Management | Must | Confirmed |
| FR-19 | The system shall run a pre-check that shows each eligibility rule as passed or failed, with the reason, before a student files a Certificate of Candidacy | Candidacy Management | Must | Confirmed |
| FR-20 | The system shall check automatically: affiliation with the organization's department or program, enrollment, year level, not graduating before the term ends, prior officer service (student council positions), no active sanction, and one position per election | Candidacy Management | Must | Confirmed |
| FR-21 | The system shall require a Certificate of Grades upload so COMELEC can verify that no grade is below 3.00 in the previous semester | Candidacy Management | Must | Confirmed |
| FR-22 | The system shall let COMELEC approve, return for compliance, or disqualify an application (with a reason), and shall record each decision | Candidacy Management | Must | Confirmed (statuses proposed) |
| FR-23 | The system shall allow optional party lists, accredited by COMELEC | Candidacy Management | Should | Confirmed |
| FR-24 | The system shall let students file protests against candidates within a deadline, and let a disqualified applicant file one appeal, decided by OSAS | Candidacy Management | Must | Confirmed |
| FR-25 | The system shall present a position with only one candidate as a Yes/No question and mark a position with no candidate as vacant | Election and Voting | Must | Confirmed |
| FR-26 | The system shall build each election's voter list from its scope (program, department, organization, or whole campus) and freeze it when the ballot is locked | Election and Voting | Must | Confirmed (scope); Proposed (freeze) |
| FR-27 | The system shall allow voting only during the voter's department voting slot or the final catch-up window | Election and Voting | Must | Confirmed |
| FR-28 | The system shall accept exactly one ballot per eligible voter per election and store the ballot with no link to the voter | Election and Voting | Must | Confirmed |
| FR-29 | The system shall give each voter a receipt code and provide a public page to confirm that the ballot was counted | Election and Voting | Must | Confirmed |
| FR-30 | The system shall lock candidate pages and party lists once voting opens (campaign freeze) | Election and Voting | Must | Confirmed |
| FR-31 | The system shall hide vote counts until voting closes, require certification by two COMELEC members (and an OSAS countersignature for campus-wide elections), then publish the full results | Election and Voting | Must | Confirmed |
| FR-32 | The system shall show live turnout (not vote counts) to COMELEC while voting is open | Election and Voting | Should | Proposed |
| FR-33 | The system shall provide role dashboards: student home (elections and candidacy status), officer home (letters in progress, compliance status, upcoming events), OSAS Admin overview, and a read-only student council view | All | Must | Confirmed |
| FR-34 | The system shall block conflicts of interest: COMELEC members cannot run in or review their own election; signatories cannot act on letters from an organization they are an officer of | Shared | Must | Confirmed |
| FR-35 | The system shall never delete ballots, candidates, or elections; corrections shall be made by voiding with a recorded reason, and all privileged actions shall be written to an audit log | Shared | Must | Confirmed |
| FR-36 | The system shall send email and in-app notifications when a letter, application, or election changes status | Shared | Should | Proposed |
| FR-37 | Term limits, emergency pause of voting, one-device voting sessions, minimum membership length, automatic officer access removal, timed document deletion | — | Won't (this release) | Not selected by the team |

## 2.6 Non-Functional Requirements

Table 16. Non-functional requirements (ISO/IEC 25010)

| ID | Category | Requirement | Source |
|---|---|---|---|
| NFR-01 | Performance Efficiency | The ballot submission shall complete within 500 ms at the 95th percentile during a load test of 30,000 simulated voters across the voting schedule | Confirmed (30,000+ users); Proposed (500 ms target) |
| NFR-02 | Performance Efficiency | The ballot submission error rate shall be below 0.1% during a load test of 5,000 voters within 10 minutes in one voting slot | Proposed |
| NFR-03 | Reliability | Voting shall not depend on the University Student API being available; eligibility shall be resolved before voting opens | Proposed |
| NFR-04 | Security | One-time codes shall be 6 digits, stored only as a hash, expire after 5 minutes, and allow at most 5 attempts and 3 sends per 15 minutes | Proposed |
| NFR-05 | Security | Voting, approving, and certifying shall require a sign-in within the last 15 minutes | Proposed |
| NFR-06 | Security | All pages and API calls shall use HTTPS | Proposed |
| NFR-07 | Security (Integrity) | Exactly one ballot per voter per election shall be enforced by a database unique constraint inside a single transaction | Confirmed (one vote); Proposed (mechanism) |
| NFR-08 | Security (Confidentiality) | No database column or key shall link a voter to a ballot; ballot timestamps shall be rounded | Confirmed (secret ballot); Proposed (mechanism) |
| NFR-09 | Usability | Student screens shall be fully usable on a smartphone (mobile-first layout) | Proposed |
| NFR-10 | Privacy (RA 10173) | A privacy notice and consent shall be shown at first sign-in; Certificates of Grades shall be visible only to the applicant and COMELEC | Confirmed (COG privacy); Proposed (notice) |
| NFR-11 | Maintainability | Code shall be organized by module and stored in the Git repository on GitHub | Confirmed (GitHub repository); Proposed (structure) |
| NFR-12 | Accountability | Every privileged action shall be recorded in an append-only audit log kept for each academic year | Confirmed (audit trail); Proposed (retention) |

## 2.7 User Stories and Acceptance Criteria

Table 17 has at least one user story for each core "Must" requirement. The acceptance criteria use the rules the team confirmed.

Table 17. User stories and acceptance criteria

| ID | User Story | Acceptance Criteria | FR |
|---|---|---|---|
| US-01 | As a student, I want to vote from my phone during my department's slot so that I can take part in the election. | Given I am on the voter list and my department slot is open, when I enter the one-time code from my university email and submit my ballot, then the system saves it and shows a receipt code. | FR-04, FR-27, FR-28, FR-29 |
| US-02 | As a student, I want the system to stop me from voting twice so that the election stays fair. | Given I have already voted in this election, when I try to submit another ballot, then the system rejects it and no second ballot is stored. | FR-28 |
| US-03 | As a student, I want to see right away whether I qualify for a position so that I do not waste time filing. | Given a program organization election, when I choose a position and I am not enrolled in that program, then the pre-check shows the affiliation rule as failed with the reason and I cannot submit. | FR-19, FR-20 |
| US-04 | As a student council aspirant, I want my officer history checked automatically so that my qualification is clear. | Given a student council position with the prior-officer rule, when I run the pre-check, then the system passes the rule only if I hold or held an officer post in an accepted organization. | FR-20, FR-07 |
| US-05 | As a COMELEC member, I want to verify the uploaded Certificate of Grades so that only students with no grade below 3.00 last semester become candidates. | Given an application with an uploaded COG, when I mark the grade rule as failed, then the application cannot be approved unless I record an override reason. | FR-21, FR-22 |
| US-06 | As an org officer, I want to see where my letter is so that I know whom to follow up with. | Given a submitted letter, when I open it, then I see the current office, the number of working days there, and the history of actions with remarks. | FR-13, FR-14, FR-15 |
| US-07 | As OSAS, I want to be alerted when a letter waits too long so that I can follow up. | Given a letter at one office, when it reaches 3 working days, then it is flagged overdue; when it reaches 7 working days, then the OSAS head is alerted. | FR-17 |
| US-08 | As an org officer, I want attendance recorded by scanning QR codes so that the attendance sheet is generated automatically. | Given an ongoing event, when I scan a student's QR code, then the attendance is recorded once, and the attendance sheet includes the student. | FR-10, FR-11 |
| US-09 | As OSAS, I want organizations with overdue event reports blocked from new proposals so that reports are submitted on time. | Given an organization with an overdue post-event report, when an officer tries to submit a new activity proposal, then the system blocks it and names the overdue report. | FR-12 |
| US-10 | As a COMELEC member, I want results hidden until voting closes and certified by two members so that results are trustworthy. | Given voting is open, when anyone requests the tally, then it is refused; given voting is closed, when two different COMELEC members certify, then the results can be published. | FR-31 |
| US-11 | As a voter, I want to confirm that my ballot was counted without revealing my choices. | Given I have a receipt code, when I enter it on the verification page, then the system confirms the ballot was counted and shows no choices. | FR-29 |

## 2.8 Requirements Traceability Matrix (Initial)

Table 18. Initial requirements traceability matrix

| Requirement | Specific Problem | Specific Objective | User Story |
|---|---|---|---|
| FR-04, FR-25 to FR-31 | 1. __________ (election voting) | Objective 1 | US-01, US-02, US-10, US-11 |
| FR-18 to FR-24 | 2. __________ (candidate qualification) | Objective 2 | US-03, US-04, US-05 |
| FR-05 to FR-12 | 3. __________ (organizations and events) | Objective 3 | US-08, US-09 |
| FR-13 to FR-17 | 4. __________ (letter tracking) | Objective 4 | US-06, US-07 |
| NFR-01, NFR-02, NFR-03 | 5. __________ (load) | Objective 5 | — |
| FR-01 to FR-03, FR-33 to FR-36 | Supports all | Objectives 1–4 | — |

## 2.9 Requirements Sign-off

> Not yet signed.

Table 19. Requirements sign-off

| Field | Entry |
|---|---|
| Client Representative | __________ |
| Position | __________ |
| Signature / Date | __________ |
| Systems Analyst | __________ |
| Signature / Date | __________ |

# Chapter 3. Process Modeling (Structured Analysis)

The process models in this chapter use Gane and Sarson notation. Processes are rounded rectangles numbered 1.0, 2.0, and so on. External entities are squares. Data stores are open-ended rectangles labeled D1, D2, and so on. Data flows are labeled arrows. All diagrams are drawn in the project Miro board. The Miro diagram widget has no open-ended rectangle, so data stores appear there as double-sided boxes; redraw them as open-ended rectangles if the instructor requires the exact shape.

## 3.1 Context Diagram (Level 0)

Figure 4 shows the whole system as one process (0) with eight external entities. Table 20 lists the main data flows.

Figure 4. Context diagram of __________ (System Title) — Miro board, frame "Ch3 – Context Diagram"

Table 20. Context diagram data flows

| External Entity | Data Flows Into the System | Data Flows Out of the System |
|---|---|---|
| Student | sign-in request, one-time code, ballot, candidacy application, Certificate of Grades, protest, appeal, membership request | eligibility result, ballot, receipt code, application status, published results, attendance QR code |
| Org Officer | organization details, member list, event details, letter and attachment, attendance scan, post-event report | letter status, compliance status, event status |
| Signatory / Org Adviser | letter decision and remarks | letters awaiting action, overdue reminders |
| COMELEC | election setup, review decision, protest ruling, certification | review queue, turnout, tally |
| OSAS Admin | accreditation decision, routing template, office and signatory list, COMELEC appointment, appeal decision, countersignature | campus overview, overdue and escalated letters, audit log |
| Student Council | view request | organization list, event calendar, election schedule |
| University Student API | student record (department, program, year level, enrollment status) | student lookup request |
| Email Service | delivery status | one-time code email, notification email |

## 3.2 Level 1 DFD

Figure 5 breaks process 0 into six processes, one for each module in Section 2.4. Table 21 lists the data stores.

Figure 5. Level 1 DFD of __________ (System Title) — Miro board, frame "Ch3 – Level 1 DFD"

Table 21. Level 1 processes and data stores

| Process | Reads From / Writes To | Module |
|---|---|---|
| 1.0 Manage Access and Identity | D1 Users and Roles, D2 Student Records | Identity and Access |
| 2.0 Manage Organizations | D1, D2, D3 Organizations | Organization Management |
| 3.0 Manage Events | D3, D4 Events, D5 Letters | Event Management |
| 4.0 Track Letters | D3, D5 Letters | Letter Tracking |
| 5.0 Process Candidacy | D2, D3, D6 Candidacy Applications, D7 Elections | Candidacy Management |
| 6.0 Conduct Elections | D2, D6, D7 Elections, D8 Ballots | Election and Voting |
| All processes | D9 Audit Log (write only) | Shared |

## 3.3 Level 2 DFD

Process 6.0 Conduct Elections is the core process. Figure 6 explodes it into six sub-processes. Balancing: the inputs and outputs of Figure 6 match those of process 6.0 in Figure 5. The inputs are the election setup, ballot, one-time code, and certification. The outputs are the receipt code, turnout, tally, and published results.

Figure 6. Level 2 DFD of Process 6.0 Conduct Elections — Miro board, frame "Ch3 – Level 2 DFD (6.0)"

Table 22. Sub-processes of 6.0 Conduct Elections

| Sub-process | Input | Output | Data Stores |
|---|---|---|---|
| 6.1 Set Up Election | election setup (COMELEC) | election record, voting slots | D7 |
| 6.2 Lock Voter List and Ballot | approved candidates (D6), student records (D2) | frozen voter list, ballot | D2, D6, D7 |
| 6.3 Verify Voter and Send Code | vote request (Student) | one-time code email (Email Service) | D7 |
| 6.4 Cast Ballot | ballot, one-time code (Student) | receipt code (Student); turnout (COMELEC) | D7, D8 |
| 6.5 Tally Votes | close event (COMELEC) | tally (COMELEC) | D7, D8 |
| 6.6 Certify and Publish Results | certification (COMELEC, OSAS) | published results (Student) | D7, D9 |

## 3.4 Process Specifications

### 3.4.1 Structured English: Process 6.4 Cast Ballot

```
GET voter record FROM D7 using election_id and student_id
IF voter record not found THEN
    REJECT with message 'You are not on the voter list for this election'
ELSE IF current time is outside the voter's department slot AND outside the catch-up window THEN
    REJECT with message 'Voting is not open for your department at this time'
ELSE IF one-time code is invalid OR expired OR attempts exceeded THEN
    REJECT with message 'Invalid or expired code'
ELSE IF a participation record already exists for this voter and election THEN
    RETURN the existing receipt code (repeated submission)
ELSE
    FOR EACH position on the ballot
        IF selections > seats for the position THEN
            REJECT with message 'Too many selections for <position>'
        ENDIF
    ENDFOR
    BEGIN TRANSACTION
        WRITE participation record (election_id, student_id, voted_at) to D7
        WRITE ballot (random ballot_id, receipt_code, rounded cast time) to D8
        WRITE each choice (ballot_id, position_id, candidate_id or Yes/No) to D8
        ADD 1 to turnout counter for the voter's department
    COMMIT
    RETURN receipt code
ENDIF
```

### 3.4.2 Decision Table: Letter Deadline Rule (Process 4.0)

Table 23. Decision table for letter deadlines

| Conditions / Actions | Rule 1 | Rule 2 | Rule 3 |
|---|---|---|---|
| Working days at current office < 3 | Y | N | N |
| Working days at current office ≥ 7 | N | N | Y |
| Keep waiting for the same signatory | X | X | X |
| Flag as overdue and send a daily reminder to the signatory | | X | X |
| Alert the OSAS head (escalation) | | | X |

### 3.4.3 IPO Chart: Process 6.5 Tally Votes

Table 24. IPO chart for Tally Votes

| Input | Process | Output |
|---|---|---|
| Election status (D7); ballot choices (D8); positions and seats (D7) | 1. Refuse if the election status is not Closed. 2. Count choices per candidate for each position. 3. For Yes/No positions, count Yes and No. 4. Rank candidates per position and select the top N, where N = seats. 5. Flag ties for COMELEC. | Draft results per position: votes per candidate, winners, ties flagged |

## 3.5 Data Dictionary

Table 25. Data dictionary

| Name | Type | Composition / Description |
|---|---|---|
| ballot | Data flow | election_id + {position_id + [candidate_id \| yes_no]} + otp + idempotency_key |
| receipt code | Data flow | receipt_code |
| candidacy application | Data flow | election_id + position_id + (party_list_id) + platform + bio + photo + {document} |
| eligibility result | Data flow | {rule + passed + reason} |
| letter | Data flow | org_id + letter_type + title + attachment + (budget_amount) + (event_id) |
| letter decision | Data flow | letter_id + [approve \| return \| reject] + (remarks) |
| student record | Data flow | sr_code + department + program + year_level + enrollment_status + (expected_graduation) |
| D1 Users and Roles | Data store | {user_id + email + sr_code + verified + {role + scope_type + scope_id}} |
| D2 Student Records | Data store | {sr_code + department_id + program_id + year_level + enrollment_status + fetched_at} |
| D3 Organizations | Data store | {org_id + name + affiliation_type + (department_id) + (program_id) + status + {officer} + {member}} |
| D4 Events | Data store | {event_id + org_id + title + dates + type_flags + status + {attendance}} |
| D5 Letters | Data store | {letter_id + tracking_no + org_id + type + status + current_step + {version} + {route_step} + {action}} |
| D6 Candidacy Applications | Data store | {application_id + election_id + position_id + student_id + status + {rule_result} + {document}} |
| D7 Elections | Data store | {election_id + scope + status + {position} + {voting_slot} + {voter} + {participation}} |
| D8 Ballots | Data store | {ballot_id + election_id + receipt_code + cast_at_rounded + {choice}} |
| D9 Audit Log | Data store | {actor_id + action + entity + entity_id + (reason) + at} |
| affiliation_type | Data element | [campus \| department \| program] |
| application status | Data element | [Draft \| Submitted \| Under Review \| For Compliance \| Approved \| Disqualified \| On Appeal \| Withdrawn] |
| letter status | Data element | [Draft \| Submitted \| In Review \| Returned \| Approved \| Rejected] |
| election status | Data element | [Draft \| Pending OSAS \| Filing \| Campaign \| Locked \| Voting \| Closed \| Tallied \| Certified \| Published] |
| event status | Data element | [Draft \| Pending Approval \| Approved \| Rejected \| Ongoing \| Awaiting Report \| Overdue \| Completed] |

# Chapter 4. Object-Oriented Modeling (UML)

The UML models use the same names as the requirements (Chapter 2) and the data flow diagrams (Chapter 3).

## 4.1 Use Case Diagram

Figure 7 shows the system boundary, six human actors, and the use cases in Table 26. The University Student API and the Email Service are secondary (system) actors.

Figure 7. Use case diagram of __________ (System Title) — Miro board, frame "Ch4 – Use Case Diagram"

Table 26. Use case list

| Use Case ID | Use Case Name | Primary Actor | Description Done? |
|---|---|---|---|
| UC-01 | Cast Vote | Student | Yes (4.2) |
| UC-02 | File Certificate of Candidacy | Student | Yes (4.2) |
| UC-03 | Review Candidacy Application | COMELEC | Yes (4.2) |
| UC-04 | Act on Letter | Signatory / Org Adviser | Yes (4.2) |
| UC-05 | Submit Letter | Org Officer | No |
| UC-06 | Create Event | Org Officer | No |
| UC-07 | Record Attendance | Org Officer | No |
| UC-08 | Submit Post-Event Report | Org Officer | No |
| UC-09 | Set Up Election | COMELEC | No |
| UC-10 | Certify Results | COMELEC, OSAS Admin | No |
| UC-11 | File Protest / Appeal | Student | No |
| UC-12 | Accredit Organization | OSAS Admin | No |
| UC-13 | Manage Routing Templates | OSAS Admin | No |
| UC-14 | Verify Receipt | Student | No |
| UC-15 | View Campus Overview | OSAS Admin, Student Council | No |
| UC-16 | Sign In | All users | No |

Relationships: UC-01 Cast Vote «include» Verify One-Time Code. UC-02 File Certificate of Candidacy «include» Check Eligibility. UC-04 Act on Letter «extend» Escalate Overdue Letter.

## 4.2 Use Case Descriptions

Table 27. UC-01 Cast Vote

| Field | Description |
|---|---|
| Use Case ID and Name | UC-01 Cast Vote |
| Primary Actor | Student |
| Stakeholders and Interests | Student: vote quickly and secretly. COMELEC: one valid vote per student. OSAS: trustworthy results. |
| Preconditions | The election status is Voting; the student is on the frozen voter list; the student is signed in. |
| Trigger | The student selects "Vote" on the student home screen. |
| Main Success Scenario | 1. Student selects Vote. 2. System checks that the student is on the voter list, within the department slot or catch-up window, and has not voted. 3. System sends a one-time code to the student's university email (include: Verify One-Time Code). 4. Student enters the code. 5. System displays the ballot. 6. Student makes selections and reviews them. 7. Student submits. 8. System validates seat limits and saves the ballot in one transaction. 9. System displays the receipt code. |
| Alternate Flows | 2a. Outside the slot: System shows the student's slot time. 2b. Already voted: System shows the existing receipt. 6a. Student skips a position (abstains): allowed. 6b. Position with one candidate: Student answers Yes or No. |
| Exceptions | 4a. Code invalid or expired: System asks the student to retry or resend, within the limits. 8a. Too many selections: System shows which position to fix. 8b. Repeated submission: System returns the same receipt code. |
| Postconditions | One participation record and one unlinked ballot exist; turnout is updated. |
| Business Rules | One vote per student per election; secret ballot; voting only in the department slot or catch-up window. |
| Related Requirements | FR-04, FR-25, FR-27, FR-28, FR-29 |

Table 28. UC-02 File Certificate of Candidacy

| Field | Description |
|---|---|
| Use Case ID and Name | UC-02 File Certificate of Candidacy |
| Primary Actor | Student |
| Stakeholders and Interests | Student: know quickly whether they qualify. COMELEC: only qualified applicants. |
| Preconditions | The election's filing period is open; the student is signed in and verified. |
| Trigger | The student chooses an election and a position to run for. |
| Main Success Scenario | 1. Student selects the election and position. 2. System requests fresh student data from the University Student API. 3. System runs the automatic eligibility rules (include: Check Eligibility) and shows each result. 4. Student fills in the form (photo, platform, bio, optional party list). 5. Student uploads the Certificate of Grades. 6. Student accepts the election code and declaration. 7. System sends a one-time code; Student enters it. 8. System re-runs the rules, saves the application as Submitted, and places it in the COMELEC review queue. |
| Alternate Flows | 3a. A rule fails: System shows the rule and reason, and the student cannot continue. 4a. Student saves a draft and continues later, before the deadline. |
| Exceptions | 2a. University Student API unavailable: System pauses filing and asks the student to try again later. |
| Postconditions | An application with status Submitted and its rule results exists. |
| Business Rules | One position per election; filing only within the filing period; Certificate of Grades required. |
| Related Requirements | FR-18, FR-19, FR-20, FR-21 |

Table 29. UC-03 Review Candidacy Application

| Field | Description |
|---|---|
| Use Case ID and Name | UC-03 Review Candidacy Application |
| Primary Actor | COMELEC |
| Stakeholders and Interests | COMELEC: fair, recorded decisions. Applicant: a clear decision and reason. |
| Preconditions | The application status is Submitted or Under Review; the reviewer is a COMELEC member of this election and is not a candidate in it. |
| Trigger | A COMELEC member opens an application from the review queue. |
| Main Success Scenario | 1. COMELEC member opens the application. 2. System shows automatic rule results, re-checked against the University Student API. 3. COMELEC member opens the Certificate of Grades and marks the grade rule as passed or failed. 4. COMELEC member selects Approve. 5. System records the decision; when all rules pass, the application becomes Approved and the student becomes an official candidate. 6. System notifies the student. |
| Alternate Flows | 4a. Return for compliance: the member enters what to fix; the status becomes For Compliance. 4b. Disqualify: a reason is required; the status becomes Disqualified, and the student may appeal once. 5a. Two-person approval is enabled: the application waits for a second COMELEC member. |
| Exceptions | 2a. Student data changed (for example, the student shifted programs): System flags the application. |
| Postconditions | The decision is stored in the review history and the audit log. |
| Business Rules | A failed rule can be overridden only with a written reason. |
| Related Requirements | FR-21, FR-22, FR-34, FR-35 |

Table 30. UC-04 Act on Letter

| Field | Description |
|---|---|
| Use Case ID and Name | UC-04 Act on Letter |
| Primary Actor | Signatory / Org Adviser |
| Stakeholders and Interests | Signatory: complete information. Org Officer: a timely decision. OSAS: no skipped steps. |
| Preconditions | The letter status is In Review; the actor is a signatory of the office at the current step and is not an officer of the letter's organization. |
| Trigger | The signatory opens a letter from the inbox. |
| Main Success Scenario | 1. Signatory opens the letter. 2. System shows the attachment, the route, and the history. 3. Signatory selects Approve. 4. System records the action and moves the letter to the next step. 5. When the last step is approved, the system builds the final PDF with the approval page and verification QR code and notifies the officer. |
| Alternate Flows | 3a. Return: remarks are required; the letter goes back to the officer as Returned. 3b. Reject: the letter is closed as Rejected. |
| Exceptions | 4a. The letter reaches 3 working days without action: it is flagged overdue (extend: Escalate Overdue Letter at 7 working days). |
| Postconditions | The action is appended to the letter's history. |
| Business Rules | No step skipping; absent signatories are not replaced; letter history cannot be edited. |
| Related Requirements | FR-15, FR-16, FR-17, FR-34 |

## 4.3 Activity Diagram (To-Be Process)

Figure 8 shows the to-be process from filing to published results, with swimlanes for Student, System, and COMELEC. It cannot be compared with the As-Is diagram yet, because Figure 2 has not been drawn.

Figure 8. To-Be activity diagram: candidacy to published results — Miro board, frame "Ch4 – Activity Diagram"

## 4.4 Sequence Diagrams

Both diagrams use the boundary-control-entity pattern.

Figure 9. Sequence diagram for UC-01 Cast Vote — Miro board, frame "Ch4 – Sequence: Cast Vote"

Figure 10. Sequence diagram for UC-02 File Certificate of Candidacy — Miro board, frame "Ch4 – Sequence: File COC"

## 4.5 Class Diagram

Figure 11 shows the entity classes. They match the tables in Chapter 5 (for example, the class Ballot matches the table ballots). The classes VoterParticipation and Ballot intentionally have no association with each other, which keeps the ballot secret (NFR-08).

Figure 11. Class diagram of __________ (System Title) — Miro board, frame "Ch4 – Class Diagram"

## 4.6 State Machine Diagram

Figure 12 shows the states of a CandidacyApplication. Figure 13 shows the states of a Letter. The states match the status values in the data dictionary (Table 25).

Figure 12. State machine diagram of a CandidacyApplication — Miro board, frame "Ch4 – State: Candidacy Application"

Figure 13. State machine diagram of a Letter — Miro board, frame "Ch4 – State: Letter"

## 4.7 Model Consistency Checklist

Table 31. Model consistency checklist

| Check | Done |
|---|---|
| Every functional requirement is covered by at least one use case | Partly — 16 use cases are listed; FR-33 (dashboards) maps only to UC-15 for now |
| Every actor in the use case diagram appears as an external entity in the context diagram | Yes |
| Every Level 1 DFD process maps to one or more use cases | Yes |
| Every class in the class diagram appears in at least one sequence diagram | No — only the voting and candidacy classes appear in Figures 9 and 10 |
| Every entity class has a matching table in the ERD | Yes |
| States in the state diagrams match the status values in the data dictionary | Yes |
| Every root cause in the fishbone diagram is addressed by at least one requirement | Not possible yet — no root causes recorded |
| Every screen in the UI/UX mockups maps to a use case and a functional requirement | Not possible yet — mockups not made; planned screens are mapped in Table 45 |

# Chapter 5. Database Design

The database design follows the data stores (Table 25) and the class diagram (Figure 11). The proposed database is PostgreSQL (through Supabase). This choice has not been approved yet.

## 5.1 Entity Relationship Diagram (ERD)

Figure 14 uses crow's foot notation. Main relationships: an organization has many officers and members (1:N). Department and program organizations each belong to one department or one program (N:1). An election has many positions and voting slots (1:N). A position has many candidacy applications (1:N). An application produces at most one candidate (1:0..1). A ballot has many choices (1:N). A letter has many versions, route steps, and actions (1:N). The many-to-many relationships between users and organizations are resolved by org_members and org_officers. The many-to-many relationship between users and elections is resolved by election_voters. Ballots have no relationship with users or voter_participation, by design.

Figure 14. Entity relationship diagram (crow's foot notation) — Miro board, frame "Ch5 – ERD"

## 5.2 Normalization

> The template requires normalizing a real form or record from the client (for example, a paper election form, ballot tally sheet, or letter routing log). No such record has been collected, so this section is not yet completed. Collect one real sample from OSAS or an organization, with personal data blurred, and normalize it from UNF to 3NF here.

Source record used: __________

Unnormalized Form (UNF): __________

First Normal Form (1NF): __________

Second Normal Form (2NF): __________

Third Normal Form (3NF): __________

## 5.3 Table Specifications (Physical Data Dictionary)

Tables 32 to 39 specify the core tables. The data types are PostgreSQL types. This design is proposed and has not yet been created in a database.

Table 32. Table users

| Field | Data Type | Constraints | Description |
|---|---|---|---|
| user_id | UUID | PK | Unique user identifier |
| email | VARCHAR(120) | NOT NULL, UNIQUE | University email address |
| sr_code | VARCHAR(20) | UNIQUE, NULL | Student number (NULL for staff) |
| verified | BOOLEAN | NOT NULL, DEFAULT FALSE | TRUE when found in the University Student API |
| consent_at | TIMESTAMPTZ | NULL | Date and time of the privacy consent |

Table 33. Table organizations

| Field | Data Type | Constraints | Description |
|---|---|---|---|
| org_id | UUID | PK | Unique organization identifier |
| name | VARCHAR(150) | NOT NULL, UNIQUE | Organization name |
| affiliation_type | VARCHAR(12) | NOT NULL, CHECK IN ('campus','department','program') | Affiliation of the organization |
| department_id | UUID | FK → departments, NULL | Required when affiliation_type = 'department' |
| program_id | UUID | FK → programs, NULL | Required when affiliation_type = 'program' |
| status | VARCHAR(12) | NOT NULL, DEFAULT 'applied' | Accreditation status |

Table 34. Table org_officers

| Field | Data Type | Constraints | Description |
|---|---|---|---|
| officer_id | UUID | PK | Unique record identifier |
| org_id | UUID | FK → organizations, NOT NULL | Organization |
| user_id | UUID | FK → users, NOT NULL | Officer |
| post | VARCHAR(60) | NOT NULL | Officer post, for example President |
| term_start | DATE | NOT NULL | Start of term |
| term_end | DATE | NULL | End of term (NULL while active) |
| source | VARCHAR(12) | NOT NULL, CHECK IN ('election','appointment') | How the officer got the post |

Table 35. Table letters

| Field | Data Type | Constraints | Description |
|---|---|---|---|
| letter_id | UUID | PK | Unique letter identifier |
| tracking_no | VARCHAR(20) | NOT NULL, UNIQUE | Tracking number shown to users |
| org_id | UUID | FK → organizations, NOT NULL | Sending organization |
| letter_type_id | UUID | FK → letter_types, NOT NULL | Type of letter |
| status | VARCHAR(12) | NOT NULL, DEFAULT 'draft' | Letter status (Table 25) |
| current_step | SMALLINT | NULL | Order number of the current route step |

Table 36. Table elections

| Field | Data Type | Constraints | Description |
|---|---|---|---|
| election_id | UUID | PK | Unique election identifier |
| title | VARCHAR(150) | NOT NULL | Election title |
| scope_type | VARCHAR(12) | NOT NULL, CHECK IN ('campus','department','program','org') | Electorate scope |
| scope_id | UUID | NULL | Department, program, or organization of the scope |
| status | VARCHAR(16) | NOT NULL, DEFAULT 'draft' | Election status (Table 25) |

Table 37. Table coc_applications

| Field | Data Type | Constraints | Description |
|---|---|---|---|
| application_id | UUID | PK | Unique application identifier |
| election_id | UUID | FK → elections, NOT NULL | Election |
| position_id | UUID | FK → positions, NOT NULL | Position applied for |
| user_id | UUID | FK → users, NOT NULL | Applicant |
| party_list_id | UUID | FK → party_lists, NULL | Optional party list |
| status | VARCHAR(16) | NOT NULL, DEFAULT 'draft' | Application status (Table 25) |
| (election_id, user_id) | — | UNIQUE | One position per election |

Table 38. Table voter_participation

| Field | Data Type | Constraints | Description |
|---|---|---|---|
| election_id | UUID | FK → elections, NOT NULL | Election |
| user_id | UUID | FK → users, NOT NULL | Voter |
| voted_at | TIMESTAMPTZ | NOT NULL | Time of voting |
| idempotency_key | UUID | NOT NULL | Makes repeated submissions return the same receipt |
| (election_id, user_id) | — | PK | One vote per student per election |

Table 39. Tables ballots and ballot_choices

| Field | Data Type | Constraints | Description |
|---|---|---|---|
| ballots.ballot_id | UUID | PK | Random identifier (no link to the voter) |
| ballots.election_id | UUID | FK → elections, NOT NULL | Election |
| ballots.receipt_code | VARCHAR(16) | NOT NULL, UNIQUE | Code given to the voter |
| ballots.cast_at_rounded | TIMESTAMPTZ | NOT NULL | Cast time rounded to protect secrecy |
| ballot_choices.ballot_id | UUID | FK → ballots, NOT NULL | Ballot |
| ballot_choices.position_id | UUID | FK → positions, NOT NULL | Position |
| ballot_choices.candidate_id | UUID | FK → candidates, NULL | Chosen candidate |
| ballot_choices.yes_no | VARCHAR(3) | NULL, CHECK IN ('yes','no') | Answer for a single-candidate position |

Specifications still to be written: departments, programs, student_snapshots, user_roles, otp_codes, org_members, org_accreditations, events, event_attendance, event_reports, letter_types, routing_templates, routing_conditions, offices, office_signatories, letter_versions, letter_route_steps, letter_actions, positions, position_requirements, voting_slots, election_voters, coc_documents, coc_rule_results, coc_reviews, party_lists, candidates, protests, appeals, election_certifications, election_results, notifications, audit_log.

## 5.4 Database Schema (SQL)

The core DDL is shown below (PostgreSQL). It has not been executed against a database. The full script for every table belongs in the appendix.

```
CREATE TABLE organizations (
  org_id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name             VARCHAR(150) NOT NULL UNIQUE,
  affiliation_type VARCHAR(12)  NOT NULL
                   CHECK (affiliation_type IN ('campus','department','program')),
  department_id    UUID REFERENCES departments(department_id),
  program_id       UUID REFERENCES programs(program_id),
  status           VARCHAR(12)  NOT NULL DEFAULT 'applied'
);

CREATE TABLE elections (
  election_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       VARCHAR(150) NOT NULL,
  scope_type  VARCHAR(12)  NOT NULL
              CHECK (scope_type IN ('campus','department','program','org')),
  scope_id    UUID,
  status      VARCHAR(16)  NOT NULL DEFAULT 'draft'
);

CREATE TABLE coc_applications (
  application_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  election_id    UUID NOT NULL REFERENCES elections(election_id),
  position_id    UUID NOT NULL REFERENCES positions(position_id),
  user_id        UUID NOT NULL REFERENCES users(user_id),
  party_list_id  UUID REFERENCES party_lists(party_list_id),
  status         VARCHAR(16) NOT NULL DEFAULT 'draft',
  UNIQUE (election_id, user_id)               -- one position per election
);

CREATE TABLE voter_participation (
  election_id     UUID NOT NULL REFERENCES elections(election_id),
  user_id         UUID NOT NULL REFERENCES users(user_id),
  voted_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  idempotency_key UUID NOT NULL,
  PRIMARY KEY (election_id, user_id)          -- one vote per student
);

CREATE TABLE ballots (                         -- no user_id: secret ballot
  ballot_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  election_id     UUID NOT NULL REFERENCES elections(election_id),
  receipt_code    VARCHAR(16) NOT NULL UNIQUE,
  cast_at_rounded TIMESTAMPTZ NOT NULL
);

CREATE TABLE ballot_choices (
  ballot_id    UUID NOT NULL REFERENCES ballots(ballot_id),
  position_id  UUID NOT NULL REFERENCES positions(position_id),
  candidate_id UUID REFERENCES candidates(candidate_id),
  yes_no       VARCHAR(3) CHECK (yes_no IN ('yes','no'))
);
```

# Chapter 6. System Design

## 6.1 System Architecture

The proposed architecture (not yet approved) is a three-tier web application organized as a modular monolith. The **presentation layer** is a React single-page application, with role workspaces loaded separately so that a voter downloads only the ballot screen. The **application layer** is one Express (Node.js) API server with one module for each system (auth, directory, orgs, events, letters, candidacy, elections, voting, notifications, audit), plus a background job worker for emails, voting slot timers, overdue checks, and PDF stamping. The **data layer** is PostgreSQL with database functions for the critical rules (for example, cast_ballot and act_on_letter), together with file storage for letters and Certificates of Grades. Figure 15 shows the components.

Figure 15. Component diagram — Miro board, frame "Ch6 – System Architecture"

## 6.2 Deployment Diagram and Technical Requirements

Figure 16 shows the proposed nodes: user devices, static hosting (CDN), stateless API instances behind a load balancer, the job worker, Supabase (PostgreSQL, authentication, storage, realtime), the University Student API, and the email service.

Figure 16. Deployment diagram — Miro board, frame "Ch6 – Deployment Diagram"

Table 40. Technical requirements

| Component | Minimum Requirement | Client Already Has? |
|---|---|---|
| Student device | Smartphone or computer with a current web browser and internet access | __________ |
| OSAS and signatory workstations | Computer with a current web browser | __________ |
| API server | __________ | __________ |
| Database | PostgreSQL (proposed: Supabase), size __________ | __________ |
| Email service | Transactional email provider, sending limit __________ | __________ |
| University Student API | Access credentials and endpoint documentation | __________ |
| Internet | __________ | __________ |

## 6.3 Navigation Design (Site Map)

Figure 17 shows the screens reachable from Sign In for each role workspace. Role-restricted pages are color-coded by role.

Figure 17. Site map — Miro board, frame "Ch6 – Site Map"

## 6.4 UI/UX Design

> The UI/UX deliverables that depend on user research (personas, journey), visual design (style guide), or design tools (wireframes, mockups, prototype, usability test) have not been produced. Their tables are left blank below. The user flow diagram and the planned screen-to-requirement map come from the confirmed requirements.

Table 41. UI/UX deliverable status

| No. | UI/UX Deliverable | Status |
|---|---|---|
| 1 | User personas | Not started (needs interview data) |
| 2 | User journey | Not started (needs As-Is data) |
| 3 | User flow diagram | Drawn — Figure 19 |
| 4 | Design principles and heuristics | Drafted — Table 44 |
| 5 | Style guide | Not started |
| 6 | Low-fidelity wireframes | Not started |
| 7 | High-fidelity mockups (at least 8) | Not started |
| 8 | Screen-to-requirement map | Drafted for planned screens — Table 45 |
| 9 | Interactive prototype and usability test (at least 3 users) | Not started |

### 6.4.1 User Personas

Table 42. User personas

| Field | Persona 1 | Persona 2 | Persona 3 |
|---|---|---|---|
| Name and role | __________ (Student) | __________ (Org Officer) | __________ (OSAS staff) |
| Profile | __________ | __________ | __________ |
| Tech comfort | __________ | __________ | __________ |
| Goals | __________ | __________ | __________ |
| Pain points (from evidence) | __________ | __________ | __________ |
| Design implications | __________ | __________ | __________ |

### 6.4.2 User Journey Map

Table 43. User journey map

| Stage | Action | Feeling | Pain Point (As-Is) | Opportunity (To-Be) |
|---|---|---|---|---|
| __________ | __________ | __________ | __________ | __________ |

Figure 18. User journey diagram — Miro board, frame "Ch6 – User Journey" (empty; needs research data)

### 6.4.3 User Flow

Figure 19 shows the student's path from Sign In to the receipt code, including the error paths (not on the voter list, outside the slot, invalid code, too many selections).

Figure 19. User flow for casting a vote — Miro board, frame "Ch6 – User Flow"

### 6.4.4 Design Principles and Usability Heuristics

Table 44. Design principles applied (based on Nielsen's usability heuristics)

| Principle | How the Design Applies It |
|---|---|
| Visibility of system status | Letters show "Currently at: [office], day N"; applications and elections show status labels; voters receive a receipt code |
| Error prevention | The eligibility pre-check runs before the candidacy form; seat limits are checked before a ballot is saved; letter steps cannot be skipped |
| Recognition rather than recall | Applicant data (name, SR-Code, program, year) is filled in from the University Student API; the student home shows the voter's own slot time |
| Help users recognize and recover from errors | Every failed eligibility rule shows its reason; voting errors name the position to fix |
| Consistency and standards | The same status names are used in every screen, report, and diagram (Table 25) |
| Match between the system and the real world | Terms such as COC, COMELEC, party list, and signatory follow the campus usage |
| Flexibility and efficiency of use | Officers fall back to typing the SR-Code when a QR code cannot be scanned |

### 6.4.5 Style Guide

Colors: __________. Typography: __________. Buttons: __________. Status labels: __________. Form fields and error state: __________.

### 6.4.6 Low-Fidelity Wireframes

Not yet produced. The planned screens are listed in Table 45.

### 6.4.7 High-Fidelity Mockups

Not yet produced (at least 8 required, including Sign In, the ballot screen, a report screen, and at least 2 mobile screens).

### 6.4.8 Screen-to-Requirement Map

Table 45. Planned screen-to-requirement map

| Screen ID | Screen Name | User | Use Case | Requirements |
|---|---|---|---|---|
| S-01 | Sign In | All | UC-16 Sign In | FR-01, FR-04 |
| S-02 | Student Home | Student | UC-01, UC-02 | FR-33 |
| S-03 | Ballot (mobile) | Student | UC-01 Cast Vote | FR-25, FR-27, FR-28 |
| S-04 | Receipt Verification (mobile) | Student, public | UC-14 Verify Receipt | FR-29 |
| S-05 | Candidacy Pre-check and Application | Student | UC-02 File Certificate of Candidacy | FR-19, FR-20, FR-21 |
| S-06 | Officer Home | Org Officer | UC-05, UC-06 | FR-12, FR-33 |
| S-07 | Letter Detail and Timeline | Org Officer, Signatory | UC-04, UC-05 | FR-13 to FR-17 |
| S-08 | Signatory Inbox | Signatory / Org Adviser | UC-04 Act on Letter | FR-15, FR-17 |
| S-09 | Attendance Scanner (mobile) | Org Officer | UC-07 Record Attendance | FR-10 |
| S-10 | COMELEC Review Queue | COMELEC | UC-03 Review Candidacy Application | FR-21, FR-22 |
| S-11 | Turnout and Certification | COMELEC, OSAS Admin | UC-10 Certify Results | FR-31, FR-32 |
| S-12 | Campus Overview | OSAS Admin, Student Council | UC-15 View Campus Overview | FR-17, FR-33 |

### 6.4.9 Interactive Prototype and Usability Test

Table 46. Prototype and usability test summary

| Item | Entry |
|---|---|
| Prototype link | __________ |
| Number of test users and their roles | __________ |
| Average task completion rate | __________ |
| Average SUS score (optional) | __________ |
| Main changes made after testing | __________ |

## 6.5 Input Design

Table 47. Input validation rules

| Form | Field | Validation Rule | Error Message |
|---|---|---|---|
| One-time code | Code | Exactly 6 digits; not expired (5 minutes); at most 5 attempts (Proposed) | The code is invalid or has expired. Request a new code. |
| Ballot | Selections per position | Not more than the seats of the position; zero allowed (abstain) | Too many selections for [position]. Choose up to [N]. |
| Candidacy application | Position | Every automatic eligibility rule must pass | You do not meet: [rule] — [reason]. |
| Candidacy application | Certificate of Grades | Required; PDF or image only; size limit __________ (Proposed) | Upload your Certificate of Grades as a PDF or image. |
| Candidacy application | Filing date | Within the filing period | Filing for this election is closed. |
| Letter | Attachment | Required; PDF | Attach the letter as a PDF file. |
| Letter decision | Remarks | Required when returning or rejecting | Enter remarks before returning the letter. |
| Event | Type-specific fields | Venue (on-campus); consent forms and participant list (off-campus/overnight); platform link (online); budget breakdown (with fees) | [Field] is required for this event type. |
| Protest | Filing date | Within the protest deadline | The protest period for this election has ended. |

## 6.6 Output Design

Table 48. Outputs

| Output | User | Frequency | Format | Content |
|---|---|---|---|---|
| Receipt code | Student | Per ballot | Screen | Receipt code; confirmation that the ballot was recorded |
| Certified election results | Public | Per election | Screen, PDF | Votes per candidate per position, winners, certification details |
| Turnout monitor | COMELEC | Real time during voting | Screen | Turnout per department and program (no vote counts) |
| Approved letter with approval page | Org Officer | Per approved letter | PDF | Original letter, signatories with timestamps, verification QR code |
| Letter timeline | Org Officer, Signatory, OSAS | On demand | Screen | Current office, working days there, actions and remarks |
| Attendance sheet | Org Officer, OSAS | Per event | Screen, PDF | Attendees, method (QR or manual), time |
| Overdue and escalated letters | OSAS Admin | Real time | Dashboard | Letters at 3+ and 7+ working days |
| Candidate list | Public | Per election | Screen | Approved candidates, positions, party lists |

## 6.7 Security and Access Control Design

Table 49. Access matrix

| Module / Function | Student | Org Officer | Org Adviser / Signatory | COMELEC | OSAS Admin | Student Council |
|---|---|---|---|---|---|---|
| Vote | Own ballot | Own ballot | — | — | — | — |
| File candidacy, protest, appeal | Yes | Yes (as a student) | — | — | Decides appeals | — |
| Review applications, rule on protests | — | — | — | Own election only | — | — |
| Certify results | — | — | — | Own election (2 members) | Countersign (campus-wide) | — |
| Organization records | View | Own organization | View own organization | — | Full | View list |
| Events | View, attend | Own organization | View | — | Full | View calendar |
| Letters | — | Submit, track own | Act on own office's step | — | Full, manage routes | — |
| Audit log | — | — | — | — | View | — |

**Authentication:** sign-in with the university account (Proposed); one-time code before voting and at every OSAS, COMELEC, and signatory sign-in (Confirmed).

**Session:** voting, approving, and certifying require a sign-in within the last 15 minutes (Proposed).

**Audit trail:** every privileged action is appended to the audit log; letter actions, application reviews, and election administration actions are append-only; ballots, candidates, and elections are never deleted, only voided with a reason (Confirmed).

**Ballot secrecy:** the participation record and the ballot are stored with no link between them (Confirmed).

**Conflict of interest:** enforced as described in FR-34 (Confirmed).

**Privacy (RA 10173):** privacy notice and consent; private storage of Certificates of Grades with time-limited links (Proposed).

**Backup:** __________.

# Chapter 7. System Development

> No application code has been written yet. This chapter records the actual project state and the proposed plan.

## 7.1 Development Methodology

Development methodology selected: __________. Justification: __________. Diagram of the model: Miro board, frame "Ch7 – Development Methodology" (empty until a methodology is chosen).

## 7.2 Tools and Technologies

Table 50. Tools and technologies

| Category | Tool / Technology | Purpose | Status |
|---|---|---|---|
| Version control | Git, GitHub (repository: ChadBojelador/batstateu_voting_system) | Source and documentation management | In use |
| Modeling | Miro | DFDs, UML, ERD, and design diagrams | In use |
| Documentation | Markdown (project repository) | System documentation | In use |
| Front-end | React, Vite | Web user interface | Proposed |
| Back-end | Node.js, Express | API server | Proposed |
| Database and services | Supabase (PostgreSQL, Auth, Storage, Realtime) | Data storage, sign-in, files, live turnout | Proposed |
| Background jobs | pg-boss | Emails, timers, overdue checks | Proposed |
| Load testing | k6 or Artillery | Election-day load test | Proposed |
| Design | __________ | Wireframes, mockups, prototype | Not decided |
| Versions | __________ | — | Not decided |

## 7.3 Development Plan (Sprint Backlog)

Table 51. Development plan

| Sprint / Phase | Weeks | Requirements Delivered | Demo / Output |
|---|---|---|---|
| Phase 1 | __________ | FR-01 to FR-08 | Sign-in, roles, organization registry |
| Phase 2 | __________ | FR-13 to FR-17 | Letter submission, routing, approval stamp, overdue flags |
| Phase 3 | __________ | FR-09 to FR-12 | Events, QR attendance, post-event reports |
| Phase 4 | __________ | FR-18 to FR-24 | Candidacy filing, eligibility rules, review, protests, appeals |
| Phase 5 | __________ | FR-25 to FR-32 | Elections, voting slots, ballot, tally, certification |
| Phase 6 | __________ | FR-33 to FR-36, NFR-01, NFR-02 | Dashboards, exports, load test, mock election |

## 7.4 Coding Standards and Version Control

Version control: Git with the GitHub repository ChadBojelador/batstateu_voting_system. Default branch: main. Branching and review rules: __________.

Proposed coding structure: each server module has routes, a controller, a service, and validators. The critical rules are implemented as database functions. Naming standards: __________.

## 7.5 Development Progress Log

Table 52. Development progress log

| Date | Work Done | Evidence |
|---|---|---|
| December 3, 2026 | Planning documentation (system overview, six module specifications, architecture, scale and security, dashboards, roadmap) committed to the repository | Commit d4cb5a4 on main |
| __________ | __________ | __________ |

## 7.6 Key Screens and Code Highlights

Not yet available — no screens or code have been developed.

# Chapter 8. System Testing

> **Not filled.** The Chapter 8 heading in the template says "DO NOT FILL THIS CHAPTER", and the SDLC table marks testing as EXCLUDED. However, the Table of Contents still lists Sections 8.1 to 8.5, and the Grading Rubric still assigns 8 points to Chapter 8. The group must confirm the instructor's requirement before submission.

# Chapter 9. System Implementation

## 9.1 Conversion (Changeover) Strategy

Table 53. Conversion strategies

| Strategy | Description | Risk | Cost |
|---|---|---|---|
| Direct (Plunge) | Old process stops; new system starts on the same day | High | Low |
| Parallel | Old and new processes run together for a period | Low | High |
| Pilot | New system is used first in one organization or department | Medium | Medium |
| Phased | New system is introduced module by module | Medium | Medium |

Selected strategy: __________. Justification: __________.

## 9.2 Installation and Deployment Checklist

Table 54. Installation and deployment checklist

| Task | Responsible | Target Date | Done |
|---|---|---|---|
| Obtain University Student API access and documentation | __________ | __________ | No |
| Set up hosting for the web application and API (proposed) | __________ | __________ | No |
| Create the database and run migrations | __________ | __________ | No |
| Configure the email service (SPF and DKIM) | __________ | __________ | No |
| Load departments and programs from the University Student API | __________ | __________ | No |
| Create OSAS, signatory, and office accounts; load routing templates | __________ | __________ | No |
| Run the election-day load test | __________ | __________ | No |
| Configure backups | __________ | __________ | No |

## 9.3 Data Migration Plan

Records that must exist before go-live: the list of accredited organizations with their affiliation; current officers; and, before the first student council election, past officer terms, because the prior-officer rule (FR-20) depends on them. The source of these records, who will encode them, and how they will be verified: __________.

## 9.4 Training Plan

Table 55. Training plan

| Audience | Topics | Method | Duration | Trainer |
|---|---|---|---|---|
| OSAS Admin | Accreditation, routing templates, offices, COMELEC appointment, appeals, campus overview | __________ | __________ | __________ |
| Signatories and advisers | Letter inbox, approve, return, reject | __________ | __________ | __________ |
| Org Officers | Organization records, letters, events, attendance scanning, reports | __________ | __________ | __________ |
| COMELEC | Election setup, review queue, protests, turnout, certification | __________ | __________ | __________ |
| Students | Voting, receipts, candidacy filing | __________ | __________ | __________ |

## 9.5 User Manual

Planned outline (to be written with screenshots once the system is developed):

- Introduction and system requirements
- Signing in; one-time codes
- Student guide: voting, verifying a receipt, filing a candidacy, filing a protest or appeal
- Org Officer guide: organization records, submitting and tracking letters, events, attendance, post-event reports
- Signatory / Adviser guide: acting on letters
- COMELEC guide: election setup, reviewing applications, turnout, certification
- OSAS Admin guide: accreditation, routing templates, offices, COMELEC appointments, appeals, campus overview
- Troubleshooting and support contact: __________

# Chapter 10. Maintenance and Evaluation

## 10.1 Maintenance Plan

Table 56. Maintenance plan

| Type | Description | Example for This System | Frequency |
|---|---|---|---|
| Corrective | Fixing errors found after deployment | Fix a letter that is not advanced after approval | __________ |
| Adaptive | Adjusting to changes in the environment | Update when the University Student API changes its fields | __________ |
| Perfective | Adding or improving features | Add the features not selected for this release (FR-37) | __________ |
| Preventive | Preventing future problems | Re-run the load test before each campus-wide election | __________ |

Responsible after turnover: __________.

## 10.2 Backup and Recovery Plan

Backup schedule: __________. Retention: __________. Recovery test: __________. A backup and restore drill is planned before each election day (Proposed).

## 10.3 Support and Issue Reporting

Support arrangement (contact person, channel, response time, support period): __________

## 10.4 Post-Implementation Review

> No baseline measurements (Part 1) and no implementation data exist, so the review table is blank.

Table 57. Post-implementation review

| Objective | Measure | Before | After | Achieved? |
|---|---|---|---|---|
| 1. Election voting | __________ | __________ | __________ | __________ |
| 2. Candidate qualification | __________ | __________ | __________ | __________ |
| 3. Organizations and events | __________ | __________ | __________ | __________ |
| 4. Letter tracking | __________ | __________ | __________ | __________ |
| 5. Load | Ballot submission p95; error rate | — | __________ | __________ |

## 10.5 Final Requirements Traceability Matrix

Table 58. Final requirements traceability matrix

| Req. | Use Case | DFD Process | Class / Table | Module | Test Case | Status |
|---|---|---|---|---|---|---|
| FR-01, FR-04 | UC-16, UC-01 | 1.0, 6.3 | User / users | Identity and Access | Not applicable (Ch. 8 excluded) | Designed |
| FR-05 to FR-08 | UC-12 | 2.0 | Organization, OrgOfficer / organizations, org_officers | Organization Management | — | Designed |
| FR-09 to FR-12 | UC-06, UC-07, UC-08 | 3.0 | Event / events | Event Management | — | Designed |
| FR-13 to FR-17 | UC-04, UC-05 | 4.0 | Letter / letters | Letter Tracking | — | Designed |
| FR-18 to FR-24 | UC-02, UC-03, UC-11 | 5.0 | CandidacyApplication / coc_applications | Candidacy Management | — | Designed |
| FR-25 to FR-32 | UC-01, UC-09, UC-10, UC-14 | 6.0 (6.1–6.6) | Election, Ballot, VoterParticipation / elections, ballots, voter_participation | Election and Voting | — | Designed |
| FR-33 to FR-36 | UC-15 | All | AuditLog / audit_log | Shared | — | Designed |

# Chapter 11. Summary, Conclusions, and Recommendations

## 11.1 Summary of Findings

The project has completed planning and design work for a web-based platform for student organizations of BatStateU Alangilan under OSAS. The team defined six modules: Identity and Access, Organization Management, Event Management, Letter Tracking, Candidacy Management, and Election and Voting. It also defined 36 functional requirements and 12 non-functional requirements. The confirmed design includes department and program restrictions on who can run and vote; student council candidacy limited to students with officer experience; a grade rule of no grade below 3.00 in the previous semester, verified through an uploaded Certificate of Grades; voting in department slots followed by a catch-up window; an email one-time code before voting; a secret ballot with receipt verification; two-person certification; letter routing with conditional steps, overdue flags at 3 working days, and escalation at 7; and event rules for types, QR attendance, and post-event reports. No system has been developed, tested, or evaluated yet, and no client data has been gathered for the current-process analysis.

## 11.2 Conclusions

No specific objective can be declared achieved yet, because the system has not been developed and Chapter 8 (testing and evaluation) is excluded. Conclusions per objective: __________.

## 11.3 Recommendations

- Gather evidence from OSAS and student organizations (interviews, observation, sample forms) to complete the Statement of the Problem, the As-Is analysis, PIECES, the fishbone diagram, personas, and normalization.
- Confirm the University Student API contract (endpoints, fields including expected graduation, access, limits) before development.
- Approve or replace the proposed technology stack, and set the project schedule.
- For future releases, consider the features not selected for this release: term limits, emergency pause of voting, one-device voting sessions, minimum membership length, automatic removal of officer access at term end, timed deletion of documents, liquidation reports, membership fees ledger, and accomplishment reports.

# References

> Only sources that this draft actually uses are listed. Confirm the editions the group used.

International Organization for Standardization. (2023). *ISO/IEC 25010:2023 Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE) — Product quality model*.

Nielsen, J. (2024, January 30). *10 usability heuristics for user interface design*. Nielsen Norman Group. https://www.nngroup.com/articles/ten-usability-heuristics/

Republic Act No. 10173. (2012). *Data Privacy Act of 2012*. Official Gazette of the Republic of the Philippines.

# Appendices

Table 59. Appendix status

| Appendix | Content | Status |
|---|---|---|
| A | Part 1 Documentation | To be attached by the group |
| B | Letter of request and signed client consent | __________ |
| C | Interview guide, questionnaire, and observation notes | Not yet available |
| D | Sample forms and records of the current system | Not yet available |
| E | Requirements sign-off and change request forms | Not yet signed |
| F | Test cases, defect log, and UAT forms | Excluded (Chapter 8) |
| G | Evaluation questionnaire and results | Excluded (Chapter 8) |
| H | Photos of implementation and training | Not yet available |
| I | Fishbone diagram (full size) and UI/UX files | Fishbone skeleton in Miro; UI/UX not yet produced |
| J | Curriculum vitae of the team members | __________ |
