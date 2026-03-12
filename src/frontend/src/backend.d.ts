import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Question {
    text: string;
    correctAnswerIndex: bigint;
    options: Array<string>;
}
export interface ScoreEntry {
    subject: Subject;
    user: Principal;
    score: bigint;
    totalQuestions: bigint;
}
export enum Subject {
    gk = "gk",
    math = "math",
    science = "science"
}
export interface backendInterface {
    getHighScores(): Promise<Array<ScoreEntry>>;
    getQuestions(subject: Subject): Promise<Array<Question>>;
    initializeQuestions(): Promise<void>;
    submitScore(subject: Subject, score: bigint, totalQuestions: bigint): Promise<void>;
}
