import { Component } from "react";

// Shows a message in the place of a part that throws an error.
export class Catch extends Component {
  state = { isBroken: false };
  static getDerivedStateFromError() {
    return { isBroken: true };
  }
  render() {
    return this.state.isBroken ? <p role="alert">Wrong is broken</p> : this.props.children;
  }
}
