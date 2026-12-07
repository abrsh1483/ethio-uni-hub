export const DISTRIBUTED_SYSTEMS_EXAM_BANK = {
  examId: "DS-3102-BANK",
  title: "Distributed Systems Comprehensive Exam (30 Questions)",
  defaultCourseCode: "ITec3102",
  defaultVerificationCode: "DS-VERIFY-2026",
  defaultDurationMinutes: 60,
  questions: [
    // Part I: True or False (10 Questions)
    { id: "TF-1", part: "Part I: True or False", type: "T/F", prompt: "In a distributed system, removing names that are no longer used is referred to as garbage collection.", choices: ["True", "False"], answer: "True" },
    { id: "TF-2", part: "Part I: True or False", type: "T/F", prompt: "An identifier can be reused for a different entity once the original entity is removed from the system.", choices: ["True", "False"], answer: "False" },
    { id: "TF-3", part: "Part I: True or False", type: "T/F", prompt: "Flat naming with broadcasting and multicasting scales easily beyond local-area networks.", choices: ["True", "False"], answer: "False" },
    { id: "TF-4", part: "Part I: True or False", type: "T/F", prompt: "In a naming graph, a leaf node represents a named entity and stores information such as the address or state of that entity.", choices: ["True", "False"], answer: "True" },
    { id: "TF-5", part: "Part I: True or False", type: "T/F", prompt: "In Cristian's algorithm, the time server is active and periodically pushes clock updates to client machines without waiting for requests.", choices: ["True", "False"], answer: "False" },
    { id: "TF-6", part: "Part I: True or False", type: "T/F", prompt: "In Lamport's logical clock algorithm, if event a happens before event b (a -> b), then all processes must agree that C(a) < C(b).", choices: ["True", "False"], answer: "True" },
    { id: "TF-7", part: "Part I: True or False", type: "T/F", prompt: "The Centralized mutual exclusion algorithm requires only two messages-request and grant-to complete an operation.", choices: ["True", "False"], answer: "False" },
    { id: "TF-8", part: "Part I: True or False", type: "T/F", prompt: "In the Bully election algorithm, when a process initiates an election, it sends an ELECTION message to all processes with higher process numbers.", choices: ["True", "False"], answer: "True" },
    { id: "TF-9", part: "Part I: True or False", type: "T/F", prompt: "Strict consistency requires an absolute global time order across the entire distributed system and is impossible to achieve in practice within a distributed system.", choices: ["True", "False"], answer: "True" },
    { id: "TF-10", part: "Part I: True or False", type: "T/F", prompt: "In backward recovery, a system is brought back to a previous error-free state using checkpoints.", choices: ["True", "False"], answer: "True" },

    // Part II: Multiple Choice (10 Questions)
    { id: "MC-1", part: "Part II: Multiple Choice", type: "Choice", prompt: "Which of the following best describes a location-independent name?", choices: ["A) A name that cannot be changed once assigned to a file", "B) A name that separates the name of an entity from its address, providing greater flexibility", "C) A name that contains the exact IP address and port number of a server", "D) A name that only works within a single local-area network"], answer: "B" },
    { id: "MC-2", part: "Part II: Multiple Choice", type: "Choice", prompt: "Which structured naming link allows multiple absolute path names to refer to the same node in a naming graph?", choices: ["A) Symbolic (soft) link", "B) Hard link", "C) Mount point link", "D) RDN link"], answer: "B" },
    { id: "MC-3", part: "Part II: Multiple Choice", type: "Choice", prompt: "In the three-layer partitioning of a large-scale name space (such as DNS), which layer is characterized by high stability and nodes close to the root?", choices: ["A) Managerial layer", "B) Administrational layer", "C) Global layer", "D) Local layer"], answer: "C" },
    { id: "MC-4", part: "Part II: Multiple Choice", type: "Choice", prompt: "Which name resolution approach places less performance demand on name servers because the client's name resolver contacts each name server step by step?", choices: ["A) Recursive name resolution", "B) Iterative name resolution", "C) Multicast resolution", "D) Attributed resolution"], answer: "B" },
    { id: "MC-5", part: "Part II: Multiple Choice", type: "Choice", prompt: "In vector clocks with N processes, how does a process update its vector when it receives a message?", choices: ["A) It resets all elements in its vector to zero", "B) It increments its own logical clock in the vector by one and takes the element-wise maximum of its own vector and the received vector", "C) It only increments the sender's clock value by one", "D) It replaces its entire vector with the sender's vector without incrementing"], answer: "B" },
    { id: "MC-6", part: "Part II: Multiple Choice", type: "Choice", prompt: "In the Ricart & Agrawala distributed mutual exclusion algorithm, what is the total number of messages required for a process to enter a critical region in a system of n processes?", choices: ["A) n", "B) 2n", "C) 2(n - 1)", "D) 3(n - 1)"], answer: "C" },
    { id: "MC-7", part: "Part II: Multiple Choice", type: "Choice", prompt: "Which replication scheme copies the entire primary database to every site in the distributed system, offering high redundancy and reduced latency but slower updates?", choices: ["A) Full replication", "B) Partial replication", "C) No replication", "D) Asynchronous batch replication"], answer: "A" },
    { id: "MC-8", part: "Part II: Multiple Choice", type: "Choice", prompt: "Which data-centric consistency model guarantees that all processes see all shared accesses in the same order, without requiring ordering by a global timestamp?", choices: ["A) Strict consistency", "B) Linearizability consistency", "C) Sequential consistency", "D) FIFO consistency"], answer: "C" },
    { id: "MC-9", part: "Part II: Multiple Choice", type: "Choice", prompt: "Which client-centric consistency model guarantees that a process never sees a version of data older than what it has already read?", choices: ["A) Monotonic reads", "B) Monotonic writes", "C) Read your writes", "D) Writes follow reads"], answer: "A" },
    { id: "MC-10", part: "Part II: Multiple Choice", type: "Choice", prompt: "Which fault classification describes a fault that occurs once, then disappears, and goes away if the operation is repeated (such as a bird flying through a microwave beam)?", choices: ["A) Permanent fault", "B) Intermittent fault", "C) Transient fault", "D) Byzantine fault"], answer: "C" },

    // Part III: Fill in the Blank (10 Questions)
    { id: "FB-1", part: "Part III: Fill in the Blank", type: "Blankspace", prompt: "Separating an entity's name from its address makes the name ____________.", choices: [], answer: "location independent", acceptedAnswers: ["location independent", "location-independent"] },
    { id: "FB-2", part: "Part III: Fill in the Blank", type: "Blankspace", prompt: "In Cristian's algorithm, round trip time (RTT) is computed as (T1 - T0), and the estimated message propagation time is ____________.", choices: [], answer: "(T1 - T0)/2", acceptedAnswers: ["(T1 - T0)/2", "(t1 - t0)/2", "(T1-T0)/2", "(t1-t0)/2"] },
    { id: "FB-3", part: "Part III: Fill in the Blank", type: "Blankspace", prompt: "The time difference between two computers is known as ____________, while clock drift over time is called ____________.", choices: [], answer: "drift; clock skew", acceptedAnswers: ["drift; clock skew", "clock skew and drift", "skew; drift"] },
    { id: "FB-4", part: "Part III: Fill in the Blank", type: "Blankspace", prompt: "In DNS, a non-overlapping part of the name space implemented by a separate name server is called a ____________.", choices: [], answer: "zone", acceptedAnswers: ["zone"] },
    { id: "FB-5", part: "Part III: Fill in the Blank", type: "Blankspace", prompt: "In LDAP, the collection of all directory entries in a directory service is called the ____________.", choices: [], answer: "Directory Information Base", acceptedAnswers: ["directory information base", "dib"] },
    { id: "FB-6", part: "Part III: Fill in the Blank", type: "Blankspace", prompt: "Two events x and y in different processes that do not exchange messages (neither x -> y nor y -> x) are said to be ____________.", choices: [], answer: "concurrent", acceptedAnswers: ["concurrent"] },
    { id: "FB-7", part: "Part III: Fill in the Blank", type: "Blankspace", prompt: "In the Berkeley algorithm, a master machine called a ____________ periodically asks other machines for their clock values and computes an average adjustment.", choices: [], answer: "time daemon", acceptedAnswers: ["time daemon", "daemon"] },
    { id: "FB-8", part: "Part III: Fill in the Blank", type: "Blankspace", prompt: "The most serious failure model, in which a server may produce arbitrary responses at arbitrary times, is called an ____________ (or Byzantine) failure.", choices: [], answer: "arbitrary", acceptedAnswers: ["arbitrary", "byzantine"] },
    { id: "FB-9", part: "Part III: Fill in the Blank", type: "Blankspace", prompt: "Adding extra bits to recover from garbled bits during error correction is an example of ____________ redundancy.", choices: [], answer: "information", acceptedAnswers: ["information"] },
    { id: "FB-10", part: "Part III: Fill in the Blank", type: "Blankspace", prompt: "In checkpointing, constructing a consistent global state from local states for recovery is called a ____________.", choices: [], answer: "distributed snapshot", acceptedAnswers: ["distributed snapshot", "recovery line", "distributed snapshot (or recovery line)"] },
  ],
};

export function gradeExamSubmission(questions, answersMap) {
  let correctCount = 0;
  const details = (questions || []).map((q) => {
    const rawUser = String(answersMap?.[q.id] ?? "").trim();
    const normUser = rawUser.toLowerCase();
    const normAns = String(q.answer || "").trim().toLowerCase();
    let isCorrect = false;

    if (q.type === "Choice") {
      const letterUser = normUser.slice(0, 1);
      const letterAns = normAns.slice(0, 1);
      isCorrect = Boolean(letterUser && letterUser === letterAns);
    } else if (Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length > 0) {
      isCorrect = q.acceptedAnswers.some((acc) => String(acc).trim().toLowerCase() === normUser);
    } else {
      isCorrect = normUser.length > 0 && normUser === normAns;
    }

    if (isCorrect) correctCount += 1;
    return {
      questionId: q.id,
      prompt: q.prompt,
      studentAnswer: rawUser || "(No answer)",
      correctAnswer: q.answer,
      isCorrect,
    };
  });

  const totalQuestions = (questions || []).length;
  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  return { correctCount, totalQuestions, percentage, details };
}
