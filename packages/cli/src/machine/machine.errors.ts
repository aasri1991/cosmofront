// Ctrl+C at a question: the command ends without a word, as a stopped one does.
export class Interrupted extends Error {
  constructor() {
    super("Interrupted");
    this.name = "Interrupted";
  }
}
