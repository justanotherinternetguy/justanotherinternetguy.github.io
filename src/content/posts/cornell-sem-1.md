---
title: 'Recap: FA26 at Cornell University'
date: 2026-12-22
tags: [cornell]
---


Just wrapped up my first semester at Cornell! It has been a wonderful semester with many new things learned, new friends made, and projects started. I've been very involved around campus and I'd overall rate this semester a solid 6/10. There were both successes and major failures this semester, but that's ok! Next semester will be even better.

# Academics

## CS 2112 (Honors OOP and DSA)
From the words of the legendary Prof. Andrew Myers himself, CS 2112 is the "second hardest" class a CS major will take at this institution. The first, of course, is CS 4120 (Compilers), also taught by Myers. When you hear about 2112, it is almost always from a poor CS undergrad complaining about the large project work, difficult exams, and fast pace of the course. This class was indeed challenging and stressful! I indeed did poorly on the first prelim for the class and had my bad moments. Yet, I ended with a rather satisfactory grade and I would not have done my first semester any other way. I love the class and would take it again if I could.

Prof. Myers is a great teacher and has so much insight on language/compiler design, systems design, and verification. The class teaches how to think and reason about complex algorithms, data structures, and software design. In a world full of messy AI code, poor documentation, and generally no one really knowing what they are doing, CS 2112 is a refreshing reminder about the importance of designing safe, loosely coupled, modular, and KISS software.

Our final cumulative project is a complex simulation of "critters." Critters are little programmable bugs that live on a 2D hexagonal grid. They can move around, interact with each other, pathfind, eat food from the world, and do other basic video game-y tasks. The project requires students to build a custom programming language for the critters by implementing parsing, ASTs, and interpretation to run .txt files in our custom critter programming language. We built fault injection and basic fuzzers to test and harden our languages. We learned GUI design and concurrent programming to link the frontend GUI with our backend world simulator. Finally, we built a distributed application using the MVC design pattern and an API to handle HTTP requests, allowing our frontend to connect to and simulate other backends. This is very much an oversimplification; feel free to google "Cornell CS2112" where you can find the public-facing website for the course along with resources and course material.

### Winning the Critter Tournament
At the end of the semester we were allowed to modify our final projects and present our modifications. We also were able to write code for a critter and enter it into several competitions where each critter would race or fight the others (you may read about these details [here](https://courses.cs.cornell.edu/cs2112/2026fa/tournament/)).

Our team (name: hamsters) took home 1st place in the pathfinding category and were honorably mentioned for building something incredible that no team had ever done before! We built [LLM inference using the critter programming language](https://docs.google.com/presentation/d/1J7ti6luMukrHSqYtZQAkW0jnlZevVVf8kFDJ4iAfBgg/edit).

### CritterLM

You see, the critter language is an incredibly rudimentary programming language. It only supports integers 00-99 and basic arithmetic operations. To get around these, I designed some very *interesting* workarounds, including insane integer quantization for my Stories260k LLM and a custom communication protocol with headers and packets between critters so that they could send packets of information about the different stages of inference they were computing. You can read about this in more detail [here](https://docs.google.com/presentation/d/1J7ti6luMukrHSqYtZQAkW0jnlZevVVf8kFDJ4iAfBgg/edit).

It was awesome presenting this! Everyone had a great laugh and Myers later came up to me and told me it was very memorable and he appreciated it :).


## CS 2800 (Mathematical Foundations of Computing/Discrete Structures)

Another excellent class, taught by Prof. Anke van Zuylen and Prof. Erasmo Tani, both of whom are very kind and funny teachers. This class is another challenging class that covers broadly all of the little bits and bobs of logic, proofs, and math that a computer scientist should know. We cover topics like graphs, induction, sets, finite automata, probability, and strategies to reason and solve problems with combinations of those topics. It is a very interesting class that I enjoyed taking. I don't have as much to say as there were no incredibly interesting things that happened, but the class was good and I learned a lot.

## MATH 2210 (Linear Algebra)

The standard proof-based linear algebra, taught by Prof. Karola Meszaros. I'm sure Prof. Meszaros is a great person but her lectures were pretty bad and mostly involved reading off of the textbook and notes without adding much insight. Perhaps this is partially my fault as I have much less background knowledge about math compared to computer science. The class is alright, nothing much else to say.

## ASL 1101 (ASL 1)

Taught by Prof. Brenda Schertz, ASL 1101 is a wonderful introductory class to American Sign Language. Brenda is obviously incredibly passionate about anything ASL and loves teaching. She is funny and made the class a joy to be in. Honestly, I was very intimidated at first because you are literally just thrown into an ASL-only environment from the first day (you are forbidden to speak in class). I was afraid that I would not be able to catch the very fast signing and all the vocabulary as ASL was just such a new and radically different language from the spoken languages I have much more experience learning.

After a week or two, I actually became very comfortable in the class and it was not too difficult to begin understanding the general idea of what was being signed. I think once I got better at reading fingerspelled words it became much easier for Brenda to teach us all the meaning of unknown signs. The class is very conversational and interactive; every class you can expect at least 20 minutes of pure student-student signing practice.


## STS 1126 (FWS: The "Body" in Medicine and Healing)

As a student of the College of Arts and Sciences, I had to take my mandatory 1-semester FWS. STS 1126 was taught by Dr. Ashawari Chaudhuri, a great teacher with tons of insight and personal experience on ethics, medicine, and biotechnology. In the class we read papers, books, and excerpts on different cultural and societal views of the human body, gender, self-expression, and medicine in healing/repairing the body. My favorite author was Shigehisa Kuriyama and his *The Expressiveness of the Body*. Highly recommend!


# Clubs and Campus Involvement

## Cornell GeoData
[GeoData](https://www.cugeodata.com/)! The coolest project team. I have always loved the great outdoors and hiking/backpacking/mountaineering/etc. I went backpacking through the Adirondacks and the Catskills when I was younger with my dad and now I get to apply my technical skills in environmental and geospatial projects! This semester was a lot of new member education (NME), so there wasn't too much done but I met many awesome people that know far more about environmental science and modeling than me. Really excited to learn from them! Next semester I'd like to work on models that are more intertwined with the environment (weather models/very specific snow/soil models for some phenomena). I'm on the Tech subteam, so we manage all the hardware/software that allows the other subteams to use the sensors and gadgets we create to collect data and model things.

## Cornell University Physical Intelligence (CUPI)
CUPI is just a club right now but we have TONS of funding and support from companies/startups and operate like another project team. Some of the most talented engineers and roboticists I've met at Cornell are on CUPI. We are building a hexapod robot from scratch (even down to designing our own PCBs and actuators) to do geographic surveying and soil sample collection (planned for the future using a robot arm) in partnership with GeoData. I currently manage perception for the hexapod and am working on sim2real2sim pipelines for highly accurate simulated RL environments. This semester I worked on implementing domain randomization in our sim to help train policies on a more diverse set of conditions. Next semester, I'd like to be a lot more involved in hardware and I would love to help out with the electrical/mechanical team if I could. I also have a lot to learn from CUPI!

![view of hexapod under construction](/assets/posts/cornell-sem-1/image_3.png)

![testing rig for one leg](/assets/posts/cornell-sem-1/image_1.png)

![jetson nano compute](/assets/posts/cornell-sem-1/image.png)

![robot arm for testing VLAs and lidar](/assets/posts/cornell-sem-1/image_2.png)

![final cad](/assets/posts/cornell-sem-1/image_8.png)

From CUPI I also met the founders of [Rootline Robotics](https://rootlinerobotics.com/), two recent Cornell grads that went on to found a robotics company to automate various parts of large-scale farming, crop harvesting, and agriculture. They are working on (also) super cool stuff! Unfortunately, my schedule for the summer and next semester didn't really fit their hiring needs, but it was really nice to get in touch and maybe work something out for the future.

## Cornell Cybersecurity

Coming into Cornell I already knew some of the presidents/e-board of [Cornell Cybersec](https://cornellcyber.club/) from my short stint on [SPL](https://spl.team/). I joined the Vulnerability Research/CTF team, where we learned the basics that every cyber person should know: stack overflows, heap overflows, ROP chains, NOP sleds, fuzzing, etc! Fuzzing was really cool, we were able to fuzz an older `xpdf` binary and find some vulnerabilities in the wild.

![using gdb to analyze xpdf](/assets/posts/cornell-sem-1/image_4.png)

![a hastily put-together writeup](/assets/posts/cornell-sem-1/image_5.png)

![a hastily put-together writeup 2](/assets/posts/cornell-sem-1/image_6.png)

![a hastily put-together writeup 3](/assets/posts/cornell-sem-1/image_7.png)

I hope to do more VR research and start finding CVEs next semester!

## Cornell University Artificial Intelligence (CUAI)

[CUAI](https://cuai.github.io/) is Cornell's premier undergraduate AI research group. This semester I was accepted and joined the mechinterp/post-training group, where we are doing work on mode collapse and reducing "claude-speak" in LLM output. We did not get very far unfortunately, as most of the work was also NME and just exploratory. I did pick up valuable experience, including using `slurm` to run jobs on Cornell's Unicorn HPC cluster. I learned much about RL-based post-training (RLHF, GRPO, RLVR), and the intuition behind reward models. Most of my RL experience came from robotics and video game environment RL (training models to play simple video games well), so LLM post-training RL was rather new to me. During our research into mode collapse I worked on benchmarking models for mode collapse and then seeing if a larger model's specific "fingerprint" of mode collapse would transfer if we SFT-ed a "student" model on that teacher model.

While we were able to find unique "fingerprints" of mode collapse that hinted at the larger models, SFT on the smaller model did not transfer over that same behavior.

![some cuai notes part 1](/assets/posts/cornell-sem-1/image_9.png)

![cuai notes part 2](/assets/posts/cornell-sem-1/image_11.png)

![heatmap of the most common answer and its frequency for each category and teacher model](/assets/posts/cornell-sem-1/image_10.png)

![bar charts of the three most common answers per category for each teacher model](/assets/posts/cornell-sem-1/image_12.png)

You can read the code here: [https://github.com/justanotherinternetguy/cuai-post-training/](https://github.com/justanotherinternetguy/cuai-post-training/). It is really *really* bad and I am not proud of the slop at all, but I was really just trying the things at the top of my head and trying to get a feel for post-training in general.


## Armada

I was recruited into [Armada](https://armada.build/), Cornell's own community of startup founders. Almost all of Cornell's YC admits were from Armada and it played no small role in helping Cornell's ranking in entrepreneurship climb this year. I got to meet Paul Graham (founder of YC!) and Cory Levy (founder of Z Fellows!) as we invited both of them over for private small talks and QnAs. I was also put in touch with some people at Entrepreneurs First, but they lowkey wanted me to drop out for just $10k in SF and I really believe in Paul Graham's philosophy of staying in school.

I love startups, however! I'm working on a lot of cool projects over winter break and I hope my continued experience with all these organizations at Cornell will give me the insight and knowledge to build something useful and technically challenging to solve great problems :)

## ACSU @ Cornell

I joined the [Association of Computer Science Undergraduates](https://acsu.cornell.edu/) at Cornell, where we helped to host events, bring in speakers, and connect Cornell CS undergrads with companies and recruiters. We hosted a professor-student luncheon this semester, where we brought in some really interesting and successful professors in their fields to chat with the students! I got to sit down with Prof. Walker White, a legend in the CS community at Cornell and a game developer. He was a really cool guy! :)


# Activities and Sidequests

## Winning BigRedHacks

[Related post](https://internetguy.dev/posts/big-red-hacks-2026.html)

I won an iPad 11 at BigRedHacks, Cornell's biggest annual hackathon!

[Watch the demo video here](https://www.youtube.com/watch?v=En-0JZqomAg)!


## Winning $2.5k in NYC

![Cerebral Valley tweet announcing team routr in 2nd place](/assets/posts/cornell-sem-1/image_13.png)

A friend from CUPI and I teamed up to build [routr](https://cerebralvalley.ai/e/gemini-4-nyc/hackathon/gallery?project=29), an improved agent-assisted algorithm to route copper traces on the hardest PCBs from research datasets. You can watch our live presentation [here](https://x.com/cerebral_valley/status/2127483991754493971?R5=BQQaPab077PhSl1273A) and visit the poorly made hackathon demo website [here](https://routr.internetguy.dev/). We came in second and won $2.5k each.

## Winning (another) $2.5k

In what can only be described as [Ohio State University's version of MIT Battlecode](https://www.joinbuilders.org/buildathon/tracks/builders), *another* friend from CUPI and I won $2.5k each by winning first place. Nothing much to say, we were just better :)

## Homelab

With the money I won, I bought a new PC (with an RTX 5070) and a lot more compute and general tech shit I can use. I got a homelab set up in my dorm room. Unfortunately I never saved an image of it (somehow!) so all I can find is the homelab set up at my house now for winter break.

![homelab set up at my house](/assets/posts/cornell-sem-1/image_14.png)

It's pretty cool! I run whatever research/training/compute jobs I need on the RTX 3080 and RTX 5070, and I can host a little [Minecraft server](https://internetguy.dev/minecraft) for my friends too. All of this is managed with Proxmox.

# For next semester (and in retrospect...)

I'd like to put more time into really focusing on a few specific interests in my clubs and become a real expert in those fields. I think I have a lot of breadth and generalist experience right now that is really useful for applying to different areas of my work. I'd also like to spend a little more time on my GPA... I kinda barely scraped by this semester and my grades are pretty terrible LOL. I don't regret it though, it was my first semester of college and I can always improve. Nothing big to worry about.

In retrospect this was an awesome first semester. Cornell is a truly wonderful place full of some of the brightest and most hardworking people I have ever met. Coming from a high school with not a lot of STEM support this was a huge change for me and it really felt like I was in a Disneyland of my own. There is always so much stuff happening (especially in tech at Cornell) and I have grown a lot this semester. I really pushed myself out of my comfort zone to try and learn new things, which I think I succeeded at pretty well.
