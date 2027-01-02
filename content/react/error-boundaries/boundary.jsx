import { Component } from "react";

export class Boundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    console.log("reported", error.name);
  }

  render() {
    if (!this.state.error) return this.props.children;
    const retry = () => this.setState({ error: null });
    return (
      <>
        <p role="alert">This part is broken</p>
        <button onClick={retry}>Try again</button>
      </>
    );
  }
}
