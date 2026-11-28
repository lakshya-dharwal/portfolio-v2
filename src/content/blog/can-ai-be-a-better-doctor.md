---
title: "Can AI actually be a better doctor?"
date: 2026-11-28
summary: "My thoughts after reading Google DeepMind's AMIE research paper."
kind: Paper notes
source:
  label: "Towards Conversational Diagnostic AI · Google DeepMind"
  url: https://arxiv.org/abs/2401.05654
---

I've been trying to read more research papers lately, especially around healthcare AI, LLMs, and AI agents.

And yesterday, I came across this paper from Google DeepMind called [Towards Conversational Diagnostic Artificial Intelligence](https://arxiv.org/abs/2401.05654).

The researchers built an AI system called AMIE, designed to have medical conversations with patients, ask questions, understand symptoms, and arrive at possible diagnoses.

And apparently, it performed better than primary care physicians across several evaluation criteria.

Pretty interesting, right?

But my first thought was, **wait, doesn't ChatGPT already do this?**

I can literally open ChatGPT, describe my symptoms, and have a pretty detailed conversation about what might be going on.

So what's actually new here?

That's what got me interested in reading the paper.

## The interesting part wasn't the diagnosis

As I went through the architecture, something caught my attention.

The researchers weren't just taking an existing LLM, giving it a medical prompt, and calling it a diagnostic agent.

They built an entire system around it.

One of the most interesting components was something called a *simulated dialogue generator*.

Basically, imagine getting two AI agents to talk to each other.

One plays a patient. The other plays a doctor.

The patient has a particular medical condition, and the doctor has to ask questions, understand the symptoms, and figure out what might be wrong.

There's also a moderator to manage the interaction and a critic to evaluate the conversation.

The interesting part?

**These conversations become training data.**

So instead of relying entirely on existing doctor-patient conversations, the researchers could generate additional synthetic conversations, evaluate them, improve them, and use them to fine-tune AMIE.

I found this particularly interesting because the same idea could apply to other specialized agents.

If you can simulate realistic situations and reliably evaluate the results, you have a way to generate more training examples without collecting every interaction manually.

Of course, whether those synthetic conversations actually represent real clinical situations is another question.

## There's more to it than fine-tuning

AMIE was built using Google's PaLM 2 model.

The researchers fine-tuned it on different medical datasets, including reasoning, question answering, summarization, and clinical dialogues.

But another part I found interesting was what happened *after* training.

When AMIE receives a patient's message, it doesn't simply generate a response in one pass.

The architecture includes a process where it analyzes the conversation, generates a response, and refines that response.

This made me think about how much of an AI agent's performance comes from the actual LLM, and how much comes from the system built around it.

As someone interested in building AI products, that's probably one of my biggest takeaways from the paper.

## Okay, but is it actually better than doctors?

This is where things get interesting.

The researchers compared AMIE with primary care physicians through simulated medical consultations.

They evaluated multiple things, including diagnostic accuracy, history taking, empathy, communication, and patient confidence.

AMIE performed better across many of these criteria.

But there's a catch.

**The consultations happened through text conversations with simulated patients.**

Not in an actual hospital.

Not with real patients walking into a clinic.

And not with the physical examinations or other information a doctor would normally have available.

So when I read that AMIE outperformed physicians, my immediate question was whether we were measuring clinical ability or the ability to perform well within a particular evaluation environment.

I think both matter, but they're not necessarily the same thing.

## Something that concerns me

One thing that stood out was how well AMIE performed on patient-rated qualities such as empathy and confidence in care.

At first, that sounds great.

A system that communicates clearly, asks thoughtful questions, and makes patients feel heard could be incredibly useful.

But what happens when an AI is extremely convincing and occasionally wrong?

Someone might trust a diagnosis simply because the system explained it confidently and empathetically.

That got me thinking about the importance of uncertainty estimation.

For a healthcare agent, knowing **when not to answer** might be just as important as knowing the answer.

There needs to be a reliable way for these systems to recognize uncertainty and involve a human clinician when necessary.

## Another problem: medical knowledge doesn't stand still

Towards the end of the paper, the researchers mention something I found particularly important.

Medical knowledge keeps changing.

New research comes out. Guidelines are updated. Treatments evolve.

Even if an LLM has been trained on a massive amount of medical information, that doesn't mean its knowledge will always remain current.

I immediately thought about RAG.

Instead of relying entirely on what the model learned during training, why not allow it to retrieve current medical guidelines and research when needed?

Of course, adding RAG doesn't automatically solve the reliability problem. Retrieved information can be outdated, incorrect, or misinterpreted too.

But I think this is an interesting direction for healthcare agents.

## What I took away

I went into this paper thinking it was another attempt to show that an LLM could diagnose medical conditions.

But I came away more interested in the engineering behind AMIE.

The simulated conversations, the self-play training, the structured reasoning process, and especially the way the researchers evaluated the system.

I also liked that the paper acknowledged the gap between performing well in a simulated study and being safe enough for real clinical use.

There's clearly a lot of potential here.

But I think the more important question isn't whether AI can outperform doctors on a benchmark.

**It's whether we can build healthcare AI systems that are reliable enough to know when they're right, recognize when they're wrong, and understand when a human needs to take over.**

That's the part I'd love to explore further.

---

*Paper: [Towards Conversational Diagnostic Artificial Intelligence](https://arxiv.org/abs/2401.05654) — Google DeepMind.*
