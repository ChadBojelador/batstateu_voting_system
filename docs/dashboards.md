# Dashboards by Role
[← Overview](README.md)

---

## Screen map
```mermaid
flowchart TD
    L[Login] --> R{Roles}
    R --> ST[Student home]
    R --> OF[Officer home]
    R --> SG[Signatory inbox]
    R --> CM[COMELEC console]
    R --> OS[OSA admin console]
    R --> SC[Student council view]

    ST --> ST1[Ballot] & ST2[My candidacy] & ST3[My orgs] & ST4[Events + my QR] & ST5[Results]
    OF --> OF1[Letters] & OF2[Events] & OF3[Members] & OF4[Compliance]
    SG --> SG1[Letter detail + timeline]
    CM --> CM1[Election builder] & CM2[Review queue] & CM3[Protests] & CM4[Turnout] & CM5[Certify]
    OS --> OS1[Campus overview] & OS2[Routes + offices] & OS3[Accreditation] & OS4[Appeals] & OS5[Audit log]
```
A user with several roles can switch between workspaces.

## What each role sees
| Role | Home screen | Other screens |
|---|---|---|
| **Student** | Elections I can vote in (with my slot time and receipt); my candidacy status (pre-check, compliance requests) | My orgs, events and my attendance QR, announcements, results, receipt verification |
| **Officer** | Letters in progress (current office and days there, returned letters); compliance status (accreditation, overdue reports, proposal block); upcoming events with attendance | Letters (submit and track), events (create, scan attendance, submit reports), members, announcements |
| **Adviser / Signatory** | Letter inbox with overdue markers | Letter detail with timeline and Approve / Return / Reject; history |
| **COMELEC** | Election status and next deadlines | Election builder (positions, rules, slots), review queue, party lists, protests, live turnout, certify and export |
| **OSA Admin** | Campus overview: orgs, pending accreditations, overdue and escalated letters, active elections | Route templates and conditions, offices and signatories, COMELEC appointments, appeals, sanctions, academic calendar, audit log |
| **Student Council** | Read-only campus view | Org list, event calendar, election schedule (no letters or COC documents) |

## Design notes
- Mobile-first, since most students vote on their phones.
- The ballot screen is a separate small bundle for fast loading (see [scale-and-security.md](scale-and-security.md)).
- Every list shows status as a badge with a "days at this step" counter where it applies.
