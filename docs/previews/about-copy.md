# About

I build AI systems and study what happens when people use them. I’m especially interested in the gap between the behaviour we test and the behaviour we actually get.

## Origins

I’m self-taught. One question I keep coming back to is what happens after a prediction. What should someone do with it?

Take a model that estimates whether equipment will fail. A missed failure can be expensive. So can sending someone to investigate every warning. Choosing where to trigger an alert means understanding both costs. That’s the kind of decision I like working through, because it connects a number on a screen to the person who has to act on it.

## Experience

I work on AI and automation, connecting models to the software people already use. That includes building agents that call tools, writing evaluations and working on the interfaces that carry information between systems.

A tool call is a good example of where those pieces meet. An agent can give a plausible answer after a timeout, a retry or a switch to another tool. Reading the answer alone tells me very little about which route it took. I use execution traces to follow those decisions and look for gaps in the tests.

## How I learn

I like to write down what I expect to happen before I change anything. For a small agent, that meant writing the evaluation cases first. I could then run the same tasks after each change and look closely at the cases where the result moved.

### A research question

Are agents more likely to fail on paths that our tests never exercise? I compared the sequences of calls in real runs with those in the evaluation suite. The results were mixed. In one comparison, low coverage was a poor predictor of failure. In another, failures were concentrated on untested paths.

That distinction changed how I think about coverage. A gap gives me a reason to investigate. I still need to inspect the run to understand what went wrong.

## Direction

I want to build ML systems that people can keep evaluating after release. I’m interested in how to spot changes in incoming data, decide which failures deserve attention and tell whether a fix helped.

One question I’d like to explore further is how to choose the next test to write. A common path can affect a lot of people, while a rare path might carry a much higher cost when it fails. I’d like to understand how to weigh those risks when there’s only time to investigate a few cases.
