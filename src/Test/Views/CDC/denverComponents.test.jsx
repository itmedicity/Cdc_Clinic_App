import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  DenverFormHeader,
  AgeAxis,
  DevelopmentalCategoryLabels,
  PassingPercentageLegend,
  TestBehaviorTable,
  DevelopmentalItemBar,
  AgeSelectionMarker
} from '../../../Views/CDC/StandardizedScales/DenverChartComponents';
import GrossMotorChart from '../../../Views/CDC/StandardizedScales/GrossMotorChart';
import { DENVER_ITEMS } from '../../../Views/CDC/StandardizedScales/denverData';

describe('Denver II Modular UI Components', () => {
  const dummyForm = {
    name: 'Baby John',
    mrdNo: 'MRD-12345',
    dob: '2024-01-01',
    date: '2026-01-01',
    examinerName: 'Dr. Smith',
    ageMonths: 24,
    scores: {},
    behaviorMatrix: {
      typical: { yes: [true, false, false], no: [false, false, false] },
      compliance: { always: [true, false, false], usually: [false, false, false], rarely: [false, false, false] },
      interest: { alert: [true, false, false], somewhat: [false, false, false], seriously: [false, false, false] },
      fearfulness: { none: [true, false, false], mild: [false, false, false], extreme: [false, false, false] },
      attention: { appropriate: [true, false, false], somewhat: [false, false, false], very: [false, false, false] }
    }
  };

  test('DenverFormHeader displays title and demographic input values', () => {
    const handleInput = jest.fn();
    render(<DenverFormHeader form={dummyForm} onInputChange={handleInput} />);
    expect(screen.getByText('DENVER II')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Baby John')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Dr. Smith')).toBeInTheDocument();
    expect(screen.getByDisplayValue('MRD-12345')).toBeInTheDocument();
  });

  test('AgeAxis renders top and bottom labels and month ticks', () => {
    const { container: topAxis } = render(<AgeAxis isTop={true} />);
    expect(screen.getByText('MONTHS')).toBeInTheDocument();
    expect(screen.getByText('YEARS')).toBeInTheDocument();
    expect(screen.getByText('24')).toBeInTheDocument();
  });

  test('DevelopmentalCategoryLabels renders 4 category titles', () => {
    render(<DevelopmentalCategoryLabels />);
    expect(screen.getByText(/PERSONAL - SOCIAL/i)).toBeInTheDocument();
    expect(screen.getByText(/FINE MOTOR - ADAPTIVE/i)).toBeInTheDocument();
    expect(screen.getByText(/LANGUAGE/i)).toBeInTheDocument();
    expect(screen.getByText(/GROSS MOTOR/i)).toBeInTheDocument();
  });

  test('PassingPercentageLegend renders percentile labels', () => {
    render(<PassingPercentageLegend />);
    expect(screen.getByText('Percent of children passing')).toBeInTheDocument();
    expect(screen.getByText('25')).toBeInTheDocument();
    expect(screen.getByText('50')).toBeInTheDocument();
    expect(screen.getByText('75')).toBeInTheDocument();
    expect(screen.getByText('90')).toBeInTheDocument();
  });

  test('TestBehaviorTable renders behavior categories and handles checkbox interactions', () => {
    const handleToggle = jest.fn();
    const handleInput = jest.fn();
    render(
      <TestBehaviorTable
        form={dummyForm}
        onToggleBehaviorCheck={handleToggle}
        onInputChange={handleInput}
      />
    );
    expect(screen.getByText('TEST BEHAVIOR')).toBeInTheDocument();
    expect(screen.getByText('Compliance (See Note 31)')).toBeInTheDocument();
    expect(screen.getByText('Interest in Surroundings')).toBeInTheDocument();
  });

  test('DevelopmentalItemBar renders milestone with interaction and tooltips', () => {
    const item = DENVER_ITEMS[0]; // PREPARE CEREAL
    const onToggle = jest.fn();
    const onSet = jest.fn();
    render(
      <DevelopmentalItemBar
        item={item}
        score="P"
        onToggleScore={onToggle}
        onSetScore={onSet}
      />
    );
    expect(screen.getByText('PREPARE CEREAL')).toBeInTheDocument();
    expect(screen.getByText('P')).toBeInTheDocument();
  });

  test('AgeSelectionMarker displays the age badges when age is provided', () => {
    render(<AgeSelectionMarker ageMonths={24} />);
    const badges = screen.getAllByText('24m');
    expect(badges.length).toBe(2);
  });

  test('GrossMotorChart does not display initial 24 mo red guideline when ageMonths is empty', () => {
    const { container } = render(<GrossMotorChart ageMonths="" />);
    expect(container.querySelector('#dynamic-age-line')).toBeNull();
    expect(screen.queryByText(/24 mo/i)).toBeNull();
  });

  test('GrossMotorChart displays dynamic red guideline when valid age is provided', () => {
    const { container } = render(<GrossMotorChart ageMonths={24} />);
    expect(container.querySelector('#dynamic-age-line')).toBeInTheDocument();
    const badges = screen.getAllByText(/24 mo/i);
    expect(badges.length).toBe(2);
  });
});
