import React, { useState } from 'react';
import { useCurrentFrame, useVideoConfig, interpolate, spring } from 'remotion';

// Types
interface CampaignData {
  id: string;
  isActive: boolean;
  campaignName: string;
  delivery: string;
  actions: number;
  attributionSetting: string;
  results: number;
  reach: number;
  frequency: number;
  costPerResult: number;
  budget: number;
  amountSpent: number;
}

interface MetaAdsManagerTableProps {
  campaigns: CampaignData[];
}

// Sample data
export const sampleCampaigns: CampaignData[] = [
  {
    id: '1',
    isActive: true,
    campaignName: 'Holiday Sale Campaign',
    delivery: 'Active',
    actions: 1247,
    attributionSetting: '7-day click or 1-day view',
    results: 856,
    reach: 45230,
    frequency: 2.3,
    costPerResult: 2.45,
    budget: 5000,
    amountSpent: 2098.20
  },
  {
    id: '2',
    isActive: true,
    campaignName: 'Brand Awareness Q4',
    delivery: 'Active',
    actions: 892,
    attributionSetting: '7-day click or 1-day view',
    results: 623,
    reach: 38450,
    frequency: 1.9,
    costPerResult: 3.12,
    budget: 3500,
    amountSpent: 1944.76
  },
  {
    id: '3',
    isActive: false,
    campaignName: 'Summer Clearance',
    delivery: 'Off',
    actions: 2341,
    attributionSetting: '7-day click or 1-day view',
    results: 1823,
    reach: 67890,
    frequency: 2.8,
    costPerResult: 1.89,
    budget: 8000,
    amountSpent: 3445.47
  },
  {
    id: '4',
    isActive: true,
    campaignName: 'New Product Launch',
    delivery: 'Active',
    actions: 567,
    attributionSetting: '1-day click',
    results: 445,
    reach: 23456,
    frequency: 1.5,
    costPerResult: 4.23,
    budget: 2500,
    amountSpent: 1882.35
  },
  {
    id: '5',
    isActive: true,
    campaignName: 'Retargeting Campaign',
    delivery: 'Active',
    actions: 1678,
    attributionSetting: '7-day click or 1-day view',
    results: 1234,
    reach: 15678,
    frequency: 3.2,
    costPerResult: 1.67,
    budget: 4000,
    amountSpent: 2061.78
  },
  {
    id: '6',
    isActive: false,
    campaignName: 'Test Campaign A/B',
    delivery: 'Off',
    actions: 234,
    attributionSetting: '1-day click',
    results: 189,
    reach: 12345,
    frequency: 1.2,
    costPerResult: 5.67,
    budget: 1500,
    amountSpent: 1071.63
  }
];

// iOS-style Toggle Switch Component
const ToggleSwitch: React.FC<{ isOn: boolean }> = ({ isOn }) => {
  return (
    <div
      style={{
        ...styles.toggleSwitch,
        backgroundColor: isOn ? '#1877f2' : '#e4e6eb',
      }}
    >
      <div
        style={{
          ...styles.toggleKnob,
          transform: isOn ? 'translateX(20px)' : 'translateX(2px)',
        }}
      />
    </div>
  );
};

// Animated Table Row Component
const AnimatedTableRow: React.FC<{
  campaign: CampaignData;
  index: number;
  isActive: boolean;
}> = ({ campaign, index, isActive }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Stagger animation for each row
  const delay = index * 3;
  const progress = spring({
    frame: frame - delay,
    fps,
    config: {
      damping: 20,
      mass: 0.5,
      stiffness: 100,
    },
  });

  // Slide in from left
  const translateX = interpolate(progress, [0, 1], [-50, 0]);

  // Fade in
  const opacity = interpolate(progress, [0, 1], [0, 1]);

  // Highlight animation - starts after row is fully in view
  const highlightProgress = spring({
    frame: frame - delay - 15,
    fps,
    config: {
      damping: 30,
    },
  });

  const backgroundColor = interpolate(
    highlightProgress,
    [0, 0.3, 1],
    index % 2 === 0
      ? ['#cce5ff', '#e7f3ff', '#ffffff']
      : ['#cce5ff', '#e7f3ff', '#f9fafb']
  );

  const formatCurrency = (amount: number) => {
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatNumber = (num: number) => {
    return num.toLocaleString('en-US');
  };

  return (
    <tr
      style={{
        ...styles.dataRow,
        backgroundColor,
        transform: `translateX(${translateX}px)`,
        opacity,
      }}
    >
      <td style={{ ...styles.dataCell, ...styles.toggleColumn }}>
        <ToggleSwitch isOn={isActive} />
      </td>
      <td style={{ ...styles.dataCell, ...styles.campaignColumn, ...styles.campaignName }}>
        {campaign.campaignName}
      </td>
      <td style={styles.dataCell}>
        <span
          style={{
            ...styles.deliveryBadge,
            ...(isActive ? styles.deliveryActive : styles.deliveryOff),
          }}
        >
          {isActive ? 'Active' : 'Off'}
        </span>
      </td>
      <td style={{ ...styles.dataCell, ...styles.numberCell }}>{formatNumber(campaign.actions)}</td>
      <td style={styles.dataCell}>{campaign.attributionSetting}</td>
      <td style={{ ...styles.dataCell, ...styles.numberCell }}>{formatNumber(campaign.results)}</td>
      <td style={{ ...styles.dataCell, ...styles.numberCell }}>{formatNumber(campaign.reach)}</td>
      <td style={{ ...styles.dataCell, ...styles.numberCell }}>{campaign.frequency.toFixed(2)}</td>
      <td style={{ ...styles.dataCell, ...styles.numberCell }}>{formatCurrency(campaign.costPerResult)}</td>
      <td style={{ ...styles.dataCell, ...styles.numberCell }}>{formatCurrency(campaign.budget)}</td>
      <td style={{ ...styles.dataCell, ...styles.numberCell, fontWeight: 600 }}>
        {formatCurrency(campaign.amountSpent)}
      </td>
    </tr>
  );
};

// Main Table Component for Remotion
export const MetaAdsManagerTableRemotion: React.FC<MetaAdsManagerTableProps> = ({
  campaigns,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const [campaignStates] = useState<Record<string, boolean>>(
    campaigns.reduce((acc, campaign) => {
      acc[campaign.id] = campaign.isActive;
      return acc;
    }, {} as Record<string, boolean>)
  );

  // Header animation
  const headerProgress = spring({
    frame,
    fps,
    config: {
      damping: 20,
    },
  });

  const headerOpacity = interpolate(headerProgress, [0, 1], [0, 1]);
  const headerTranslateY = interpolate(headerProgress, [0, 1], [-20, 0]);

  return (
    <div style={styles.container}>
      <div style={styles.tableWrapper}>
        <table style={styles.table}>
          <thead>
            <tr
              style={{
                ...styles.headerRow,
                opacity: headerOpacity,
                transform: `translateY(${headerTranslateY}px)`,
              }}
            >
              <th style={{ ...styles.headerCell, ...styles.toggleColumn }}>Off/On</th>
              <th style={{ ...styles.headerCell, ...styles.campaignColumn }}>Campaign</th>
              <th style={styles.headerCell}>Delivery</th>
              <th style={styles.headerCell}>Actions</th>
              <th style={styles.headerCell}>Attribution setting</th>
              <th style={styles.headerCell}>Results</th>
              <th style={styles.headerCell}>Reach</th>
              <th style={styles.headerCell}>Frequency</th>
              <th style={styles.headerCell}>Cost per result</th>
              <th style={styles.headerCell}>Budget</th>
              <th style={styles.headerCell}>Amount spent</th>
            </tr>
          </thead>
          <tbody>
            {campaigns.map((campaign, index) => {
              const isActive = campaignStates[campaign.id];
              return (
                <AnimatedTableRow
                  key={campaign.id}
                  campaign={campaign}
                  index={index}
                  isActive={isActive}
                />
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Styles
const styles: Record<string, React.CSSProperties> = {
  container: {
    width: '100%',
    backgroundColor: '#ffffff',
    fontFamily: 'Helvetica Neue, Arial, sans-serif',
    fontSize: '13px',
    color: '#050505',
    padding: '20px',
  },
  tableWrapper: {
    overflowX: 'auto',
    border: '1px solid #dddfe2',
    borderRadius: '8px',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    backgroundColor: '#ffffff',
  },
  headerRow: {
    backgroundColor: '#f5f6f7',
    borderBottom: '1px solid #dddfe2',
  },
  headerCell: {
    padding: '12px 16px',
    textAlign: 'left',
    fontWeight: 600,
    fontSize: '12px',
    color: '#65676b',
    borderBottom: '1px solid #dddfe2',
    whiteSpace: 'nowrap',
    textTransform: 'none',
  },
  dataRow: {
    transition: 'background-color 0.2s ease',
  },
  dataCell: {
    padding: '12px 16px',
    borderBottom: '1px solid #e4e6eb',
    fontSize: '13px',
    color: '#050505',
    verticalAlign: 'middle',
  },
  toggleColumn: {
    width: '80px',
    textAlign: 'center',
  },
  campaignColumn: {
    minWidth: '200px',
  },
  campaignName: {
    fontWeight: 500,
    color: '#1877f2',
  },
  numberCell: {
    textAlign: 'right',
    fontVariantNumeric: 'tabular-nums',
  },
  deliveryBadge: {
    display: 'inline-block',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '12px',
    fontWeight: 500,
  },
  deliveryActive: {
    backgroundColor: '#e7f3ff',
    color: '#1877f2',
  },
  deliveryOff: {
    backgroundColor: '#f2f3f5',
    color: '#65676b',
  },
  toggleSwitch: {
    width: '44px',
    height: '24px',
    borderRadius: '12px',
    position: 'relative',
    transition: 'background-color 0.3s ease',
    boxShadow: 'inset 0 0 0 1px rgba(0, 0, 0, 0.04)',
    margin: '0 auto',
  },
  toggleKnob: {
    position: 'absolute',
    top: '2px',
    width: '20px',
    height: '20px',
    borderRadius: '10px',
    backgroundColor: '#ffffff',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.3)',
    transition: 'transform 0.3s ease',
  },
};

// Default export
export default MetaAdsManagerTableRemotion;

// Remotion Composition example:
/*
import { Composition } from 'remotion';
import MetaAdsManagerTableRemotion, { sampleCampaigns } from './MetaAdsManagerTableRemotion';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="MetaAdsTable"
      component={MetaAdsManagerTableRemotion}
      durationInFrames={150}
      fps={30}
      width={1920}
      height={1080}
      defaultProps={{
        campaigns: sampleCampaigns,
      }}
    />
  );
};
*/
