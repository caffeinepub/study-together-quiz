import Map "mo:core/Map";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";

actor {
  type Subject = {
    #math;
    #gk;
    #science;
  };

  module Subject {
    public func toText(subject : Subject) : Text {
      switch (subject) {
        case (#math) { "Math" };
        case (#gk) { "GK" };
        case (#science) { "Science" };
      };
    };

    public func compare(subject1 : Subject, subject2 : Subject) : Order.Order {
      switch (subject1, subject2) {
        case (#math, #math) { #equal };
        case (#math, _) { #less };
        case (#gk, #math) { #greater };
        case (#gk, #gk) { #equal };
        case (#gk, #science) { #less };
        case (#science, #science) { #equal };
        case (#science, _) { #greater };
      };
    };
  };

  type Question = {
    text : Text;
    options : [Text];
    correctAnswerIndex : Nat;
  };

  type ScoreEntry = {
    user : Principal;
    subject : Subject;
    score : Nat;
    totalQuestions : Nat;
  };

  module ScoreEntry {
    public func compare(entry1 : ScoreEntry, entry2 : ScoreEntry) : Order.Order {
      Nat.compare(entry2.score, entry1.score); // Descending order
    };
  };

  let questions = Map.empty<Subject, [Question]>();
  let scores = Map.empty<Principal, ScoreEntry>();

  public shared ({ caller }) func initializeQuestions() : async () {
    if (questions.containsKey(#math)) {
      Runtime.trap("Questions already initialized");
    };

    let mathQuestions : [Question] = [
      {
        text = "What is 2 + 2?";
        options = ["3", "4", "5", "6"];
        correctAnswerIndex = 1;
      },
      {
        text = "What is 5 x 3?";
        options = ["15", "10", "8", "12"];
        correctAnswerIndex = 0;
      },
      {
        text = "What is the square root of 16?";
        options = ["3", "4", "5", "6"];
        correctAnswerIndex = 1;
      },
      {
        text = "What is 10 - 7?";
        options = ["2", "3", "4", "5"];
        correctAnswerIndex = 1;
      },
      {
        text = "What is 12 / 4?";
        options = ["2", "3", "4", "5"];
        correctAnswerIndex = 1;
      },
      {
        text = "What is 7 + 6?";
        options = ["12", "13", "14", "15"];
        correctAnswerIndex = 1;
      },
      {
        text = "What is 9 x 2?";
        options = ["16", "18", "20", "22"];
        correctAnswerIndex = 1;
      },
      {
        text = "What is the cube of 2?";
        options = ["4", "6", "8", "10"];
        correctAnswerIndex = 2;
      },
      {
        text = "What is 15 - 9?";
        options = ["5", "6", "7", "8"];
        correctAnswerIndex = 1;
      },
      {
        text = "What is 3 x 5?";
        options = ["10", "12", "15", "18"];
        correctAnswerIndex = 2;
      },
    ];

    let gkQuestions : [Question] = [
      {
        text = "Who is the current President of the United States?";
        options = ["Joe Biden", "Donald Trump", "Barack Obama", "George Bush"];
        correctAnswerIndex = 0;
      },
      {
        text = "What is the capital of France?";
        options = ["London", "Berlin", "Paris", "Rome"];
        correctAnswerIndex = 2;
      },
      {
        text = "What is the largest ocean in the world?";
        options = ["Atlantic", "Indian", "Arctic", "Pacific"];
        correctAnswerIndex = 3;
      },
      {
        text = "Who wrote 'Romeo and Juliet'?";
        options = ["Shakespeare", "Hemingway", "Dickens", "Austen"];
        correctAnswerIndex = 0;
      },
      {
        text = "What is the national flower of India?";
        options = ["Rose", "Lily", "Lotus", "Tulip"];
        correctAnswerIndex = 2;
      },
      {
        text = "Where is the Great Barrier Reef located?";
        options = ["South Africa", "Australia", "Brazil", "Mexico"];
        correctAnswerIndex = 1;
      },
      {
        text = "Who invented the telephone?";
        options = [
          "Thomas Edison",
          "Alexander Graham Bell",
          "Nikola Tesla",
          "Albert Einstein",
        ];
        correctAnswerIndex = 1;
      },
      {
        text = "What currency is used in Japan?";
        options = ["Dollar", "Yuan", "Yen", "Won"];
        correctAnswerIndex = 2;
      },
      {
        text = "Who was the first man on the moon?";
        options = [
          "Yuri Gagarin",
          "Neil Armstrong",
          "Buzz Aldrin",
          "Michael Collins",
        ];
        correctAnswerIndex = 1;
      },
      {
        text = "What is the capital of Australia?";
        options = ["Sydney", "Melbourne", "Canberra", "Perth"];
        correctAnswerIndex = 2;
      },
    ];

    let scienceQuestions : [Question] = [
      {
        text = "What is the chemical symbol for water?";
        options = ["O2", "H2O", "CO2", "NaCl"];
        correctAnswerIndex = 1;
      },
      {
        text = "What planet is known as the Red Planet?";
        options = ["Venus", "Mars", "Jupiter", "Saturn"];
        correctAnswerIndex = 1;
      },
      {
        text = "How many bones are there in the human body?";
        options = ["206", "180", "250", "300"];
        correctAnswerIndex = 0;
      },
      {
        text = "What is the boiling point of water in Celsius?";
        options = ["90", "95", "100", "105"];
        correctAnswerIndex = 2;
      },
      {
        text = "What is the largest organ in the human body?";
        options = ["Liver", "Skin", "Heart", "Kidneys"];
        correctAnswerIndex = 1;
      },
      {
        text = "What gas do plants absorb from the atmosphere?";
        options = ["O2", "CO2", "N2", "H2"];
        correctAnswerIndex = 1;
      },
      {
        text = "What is the powerhouse of the cell?";
        options = ["Nucleus", "Mitochondria", "Ribosome", "Golgi"];
        correctAnswerIndex = 1;
      },
      {
        text = "Which planet is closest to the sun?";
        options = ["Earth", "Mars", "Mercury", "Venus"];
        correctAnswerIndex = 2;
      },
      {
        text = "What is the most abundant gas in the Earth's atmosphere?";
        options = ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"];
        correctAnswerIndex = 1;
      },
      {
        text = "What is the process by which plants make food?";
        options = ["Digestion", "Photosynthesis", "Respiration", "Fermentation"];
        correctAnswerIndex = 1;
      },
    ];

    questions.add(#math, mathQuestions);
    questions.add(#gk, gkQuestions);
    questions.add(#science, scienceQuestions);
  };

  public query ({ caller }) func getQuestions(subject : Subject) : async [Question] {
    switch (questions.get(subject)) {
      case (null) { Runtime.trap("Subject not found") };
      case (?qs) { qs };
    };
  };

  public shared ({ caller }) func submitScore(subject : Subject, score : Nat, totalQuestions : Nat) : async () {
    let entry : ScoreEntry = {
      user = caller;
      subject;
      score;
      totalQuestions;
    };
    scores.add(caller, entry);
  };

  public query ({ caller }) func getHighScores() : async [ScoreEntry] {
    scores.values().toArray().sort();
  };
};
