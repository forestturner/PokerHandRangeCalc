import React, { Component } from 'react'

class Horizontal extends Component {
  constructor (props) {
    super(props)
    this.state = {
      value: 10
    }
    this.handleChange = this.handleChange.bind(this);
  }

  handleChange(e){
    const value = e.target.valueAsNumber;
    this.props.opponentGrid.sliderChange(value/100);
    this.props.updateOGrid(this.props.opponentGrid);
    this.setState({
      value: value
    });
  }

  render () {
    const { value } = this.state
    return (
      <div className='horizontal-slider'>
        <h4>Calculate range </h4>
        <input
          type="range"
          className="range-input"
          aria-label="Top percentage of hands"
          min={0}
          max={100}
          step={.5}
          value={value}
          onChange={this.handleChange}
        />
        <div className='value'>Top percentage: {value} % of hands</div>
        <hr />
      </div>
    )
  }
}

export default Horizontal
