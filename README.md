# OFDMoney Link Budget Simulator

OFDMoney is a web-based simulation tool designed for RF engineers to build, analyze, and optimize communication links, with a special focus on OFDM waveforms. It provides a user-friendly graphical interface for creating signal chains, configuring component parameters, and visualizing link performance.

## Overview

The application allows users to drag and drop components to create a signal lineup. Each component can be configured with detailed parameters that affect the overall link performance. The simulator then calculates key metrics along the chain, providing immediate feedback on the impact of each component.

This tool is built with extensibility in mind, with plans to evolve into a fully-featured link simulator that can handle complex scenarios and detailed component characterization.

## Core Features

- **Graphical Lineup Construction:** Intuitively build your signal chain by dragging components from a palette onto a timeline.
- **Component-Specific Configuration:** Each component has a set of unique, editable parameters (e.g., an amplifier's gain and P1dB, a mixer's LO frequency, a filter's cutoff frequency).
- **Real-time Metrics (Future):** The application will calculate and display key link metrics such as power, noise figure, and center frequency at each point in the signal chain.
- **Extensible Component Library:** The library of components is designed to be easily expanded with new models and more detailed parameters.

## Future Vision

OFDMoney aims to become a comprehensive RF link budget analysis tool with advanced capabilities, including:

- **Advanced Waveform Definition:** Specify detailed OFDM parameters like the number of subcarriers, modulation type, and guard interval.
- **Complex Simulations:** Run end-to-end simulations to calculate metrics like Error Vector Magnitude (EVM) and Bit Error Rate (BER).
- **Data Visualization:** Generate plots for constellation diagrams, frequency response, and power spectral density.
- **Import/Export:** Support for importing real-world component data from formats like S-parameter files (.s2p) and CSVs for more accurate simulations.

## Tech Stack

- **Frontend:** React, TypeScript
- **State Management:** Zustand
- **Drag and Drop:** React DnD
- **Build Tool:** Vite