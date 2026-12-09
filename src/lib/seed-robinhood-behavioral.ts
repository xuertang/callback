import type { Problem } from "./types";

// Robinhood behavioral bank (notes read 9 Dec 2026). Two prompts come from
// interview reports: the project deep dive, which is a scored 60-minute
// round where mid-level candidates most often fail, and "why Robinhood".
// The conflict, failure, most-impactful-project and AI-tools questions are
// existing problems tagged in seed-company-tags.ts. The last six prompts are
// not reported: they are inferred from the job description of the Enterprise
// Build team, which turns AI-made prototypes from business teams into
// production services, and each prompt says so.

const CLOSE =
  "Answer in the first person with your own decisions and a result you can put a number on. Robinhood's interviewing guide asks for specific answers over rehearsed ones.";

const INFERRED =
  "*This prompt is inferred from the job description of Robinhood's Enterprise Build team; no interview report has confirmed it yet.*";

function behavioral(
  slug: string,
  title: string,
  summary: string,
  prompt: string[],
  hints: string[],
  strong: string[],
  inferred = false,
): Problem {
  return {
    slug,
    title,
    category: "behavioral",
    difficulty: "medium",
    companies: ["robinhood"],
    summary,
    prompt: [...prompt, "", ...(inferred ? [INFERRED, ""] : []), CLOSE].join("\n"),
    hints,
    solution: [
      "## What a strong answer contains",
      "",
      ...strong.map((s) => `- ${s}`),
    ].join("\n"),
  };
}

export const robinhoodBehavioralProblems: Problem[] = [
  behavioral(
    "project-deep-dive-presentation",
    "Present a Project Deep Dive",
    "A scored 60-minute round on one system you built: present it with a diagram, defend each decision, and leave threads on scale, consistency and failure for the interviewer to pull.",
    [
      "You have a 60-minute round with an engineer from the hiring organisation. Present one project you worked on: spend up to about 40 minutes on the system, with slides or a diagram, then expect your decisions to be challenged and to be asked what you would do differently. The framings candidates report are *give a technical deep dive into a software project* and *explain the project's complexity and scalability*.",
      "",
      "This is a technical round with its own score, not a warm-up, and two mid-level candidates named it as the round they failed. In one of those, the diagram was simple, the interviewer ran out of questions once the business logic was covered, and the hour went nowhere. In another, the candidate described what the project does without explaining the decisions behind it.",
    ],
    [
      "Lead with scope, your ownership, the impact and where the technical difficulty was. Then the decisions: what was debated, what you chose, what you would change.",
      "Plant hooks. Leave visible threads on scaling, consistency and failure handling in the diagram so the interviewer has somewhere to dig.",
      "Bring an artifact. A candidate who passed prepared three pages and pitched the project one level above the one they were interviewing for.",
    ],
    [
      "A one-page architecture diagram that you can redraw from memory, with data flow and the stores named.",
      "Three decisions, each with the alternative you rejected and why: *why this database*, *did you need a cache*, *what if the third-party call never arrives*.",
      "Two failures or incidents and what changed afterwards.",
      "Numbers for scale and for impact: request rates, data sizes, latency or cost before and after, the size of the team.",
      "A precise account of what you built yourself, and where AI tooling did a first pass that you reviewed.",
      "What you would do differently now, stated as a design change and not as a regret.",
    ],
  ),
  behavioral(
    "why-robinhood-and-why-fintech",
    "Why Robinhood, and Why Fintech?",
    "A reason tied to the company's mission and to how it works, a reason tied to the team, and evidence from your own history that both are true.",
    [
      "Why do you want to work at Robinhood, and why in financial technology? The hiring manager asks it, and the conversation with the hiring manager can end a loop that went well technically.",
      "",
      "The company lists seven values: Safety Always, Insane Customer Focus, High Performance, First-Principles Thinking, Lean & Disciplined, One Robinhood, and Participation is Power. The first two replaced the older *Safety First* and *Radical Customer Focus*, so use the current names. Candidates also report being asked about collaboration and communication in this conversation, followed by domain questions for the specific team.",
    ],
    [
      "Participation is Power, financial access for everyone, is the mission value. Connect it to something you have done or cared about, not to the stock price.",
      "Have one concrete thing about the team: a product it owns, an engineering post you read, a problem you would like to work on.",
      "Working in a regulated business is a constraint some engineers dislike. Say why it suits you, with an example where correctness or an audit requirement shaped your work.",
    ],
    [
      "A reason for the company that could not be said about any other employer, tied to its mission or to a product you use or have studied.",
      "A reason for fintech: money and trust raise the cost of being wrong, and you can point to work where you slowed down or blocked a launch for correctness or security (Safety Always).",
      "A reason for this team in particular, with a question that shows you read about it.",
      "One story per value you intend to lean on: a user-reported problem traced end to end, a deadline met without cutting correctness, an inherited approach replaced on the strength of a measurement, a disagreement you lost and then supported.",
      "What you want to learn there, which makes the answer about the next few years and not only about the offer.",
    ],
  ),
  behavioral(
    "unsafe-prototype-triage",
    "A Sponsor's Prototype Works but Is Unsafe",
    "Decide whether to harden, rebuild or redirect, say what you keep, plan the first week, and keep the person who built it involved.",
    [
      "A colleague in Finance has built a tool with an AI assistant. It works and their team already relies on it, but it has no real authentication, keeps a credential in the code and reads data it should not. They ask you to make it official. Walk me through what you do.",
    ],
    [
      "There are three outcomes, not two: harden what exists, rebuild it keeping the idea, or redirect the sponsor to something that already does the job.",
      "The sponsor proved that the workflow is worth having. Say what you keep from their work before you say what you replace.",
      "Deal with the live risk first. A credential in code is rotated today, before any redesign.",
    ],
    [
      "An immediate step that removes the live risk without taking the tool away from the team.",
      "The questions that decide the path: is the workflow proven by use, does the code meet the bar for auth, secrets, tests and error handling, does a platform capability already cover it, and what data does it touch.",
      "A clear call, harden, rebuild or redirect, with the reason, and what is kept: usually the prompts, the test cases and the sponsor's knowledge of the workflow.",
      "A plan for the first week with something the sponsor can see at the end of it.",
      "How the sponsor stays involved: they own acceptance and the examples that become the evaluation set.",
      "What done means: sign-on, audit logging, a deploy pipeline, monitoring and a named owner.",
    ],
    true,
  ),
  behavioral(
    "saying-no-to-a-stakeholder",
    "Tell Me About Saying No to a Stakeholder",
    "A request you declined or cut down, explained in the stakeholder's terms, with the part you did deliver and what happened afterwards.",
    [
      "Tell me about a time you said no to a stakeholder who was not an engineer: a request you declined, postponed or reduced. What did they want, why did you not do it as asked, how did you tell them, and how did it turn out?",
    ],
    [
      "A good no usually contains a smaller yes: the fifth of the request that delivers most of the value.",
      "Give the reason in their terms, risk, cost, time or a regulation, not in yours.",
      "Include what happened afterwards. Were they right in part, and did the relationship survive?",
    ],
    [
      "The request and the legitimate need behind it, stated fairly.",
      "Why the request as asked was the wrong thing to build: the risk, the cost, or an existing solution.",
      "What you offered instead, and how you framed the trade-off as a decision for them to make.",
      "The outcome with a result, including anything you got wrong.",
      "Evidence that the working relationship held: they came back with the next request.",
    ],
    true,
  ),
  behavioral(
    "reviewing-ai-generated-change",
    "Review This AI-Generated Change",
    "A review that teaches: correctness first, then auth and data handling, secrets, error paths, tests that assert behaviour and dependency risk, with every comment explained.",
    [
      "A teammate who is not a software engineer opens a pull request that was written almost entirely by an AI coding tool. It adds an endpoint that reads employee records and sends a summary to a chat channel, and it comes with tests that pass. Talk me through how you review it and what your comments look like. The round may hand you a real diff instead of a description.",
    ],
    [
      "Order matters: does it do the right thing, then who can call it and what data leaves, then how it fails. Style comes last or not at all.",
      "Generated tests often restate the implementation. Ask of each one what behaviour would have to break for it to fail.",
      "The author needs to be able to do better next time. Each comment says what is wrong, why it matters and what to do.",
    ],
    [
      "Correctness against the stated purpose, checked by running it and not only by reading it.",
      "Authorization and data handling: who may call the endpoint, which fields leave the system, and whether the chat channel is an appropriate destination for them.",
      "Secrets and configuration: nothing sensitive in code, in logs or in the model's prompt.",
      "Error paths: timeouts, partial failure, retries that could send the summary twice.",
      "Tests that assert behaviour, including a denied caller and a malformed record, and a look at every new dependency.",
      "Comments written to teach, separating what must change from what is optional, and an offer to pair on the first fix.",
    ],
    true,
  ),
  behavioral(
    "agent-went-wrong-in-production",
    "An Agent You Built Did Something Wrong in Production",
    "How it was detected, how far the damage reached, which control should have stopped it, and the evaluation you added so it cannot recur silently.",
    [
      "Tell me about a time an AI agent or an automated system you built did something wrong in production. How did you find out, what was affected, what did you do in the first hour, and what did you change afterwards? If you have not shipped an agent, use the closest automation you have run.",
    ],
    [
      "Start with detection. *A user told us* and *an alert fired* lead to different stories and different lessons.",
      "Name the control that should have caught it: an approval step, a permission boundary, a validation of the model's output. Was it missing, or did it fail?",
      "Finish with the evaluation case you added, and say what your evaluations still do not measure.",
    ],
    [
      "What the system was meant to do and what it did instead, concretely.",
      "How it was detected and how long that took.",
      "The blast radius, and why it was not larger: the permission or approval boundary that held.",
      "The first hour: stopping the system, undoing the effect, telling the people affected.",
      "The cause in the design, not only in the prompt, and the control that was added or repaired.",
      "The new evaluation case, and an honest statement of what remains unmeasured.",
    ],
    true,
  ),
  behavioral(
    "explain-constraint-to-business-partner",
    "Explain a Technical Constraint to a Finance or Legal Partner",
    "Plain language without losing precision, ending in the decision the partner has to make.",
    [
      "Pick a technical constraint from your own work, for example why a report cannot be real-time, why two systems disagree for a few minutes, or why a model cannot be trusted with a certain decision. Explain it to me as if I were a partner in Finance or Legal who needs to act on it.",
    ],
    [
      "Begin with what it means for them, then give only as much mechanism as that needs.",
      "An analogy from their own domain beats one from yours: a ledger that closes at the end of the day, a contract that is signed but not yet countersigned.",
      "End with the decision they have to make and the options, each with its cost.",
    ],
    [
      "The consequence first, in the partner's terms: what they can and cannot rely on, and when.",
      "A mechanism explained in two or three sentences with no jargon left undefined.",
      "No loss of precision: the numbers that matter, such as how stale and how often, stated exactly.",
      "The options open to them, with the cost and the risk of each.",
      "A check that the explanation landed, by asking what they will tell their own team.",
    ],
    true,
  ),
  behavioral(
    "repeated-solution-to-shared-capability",
    "When Did You Turn a Repeated Solution Into a Shared Capability?",
    "The second time you solved the same problem, the paved path you built from it, and whether other teams adopted it.",
    [
      "Tell me about a time you noticed that you, or several teams, were solving the same problem repeatedly, and you turned the solution into something shared: a library, a template, a service or a documented path. How did you decide it was worth doing, what did you build, and who uses it now?",
    ],
    [
      "The trigger is usually the second or third occurrence. Building a platform after one use is the opposite mistake, and saying so shows judgment.",
      "A shared capability is a product. Who were its first users, and what did you change because of them?",
      "Adoption is the result. Count the teams or projects that use it and the ones that chose not to.",
    ],
    [
      "The repeated problem and the evidence that it was repeated.",
      "Why then: what the duplication was costing, and why not earlier.",
      "What you built, kept deliberately small, and what you left out.",
      "How you got the first adopters and what their feedback changed.",
      "Adoption and effect with numbers, and who maintains it now.",
    ],
    true,
  ),
];
