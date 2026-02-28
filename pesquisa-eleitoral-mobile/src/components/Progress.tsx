import { useState } from 'react'
import { View, Text, StyleSheet, useWindowDimensions } from 'react-native'
import Feather from '@expo/vector-icons/Feather'

type Step = {
	label: string
}

type ProgressProps = {
	currentStep: number
	steps?: Step[]
}

const defaultSteps: Step[] = [
	{ label: 'Dados do Eleitor' },
	{ label: 'Questionario' },
	{ label: 'Conclusao' },
]

type StepLayout = {
	slotX: number
	groupX: number
	groupWidth: number
}

const CIRCLE_SIZE = 40
const CIRCLE_RADIUS = CIRCLE_SIZE / 2
const PADDING_X = 40
const PADDING_Y = 12
const LINE_HEIGHT = 3

export function Progress({ currentStep, steps = defaultSteps }: ProgressProps) {
	const safeStep = Math.min(Math.max(currentStep, 1), steps.length)
	const [stepLayouts, setStepLayouts] = useState<StepLayout[]>([])
	const { width } = useWindowDimensions()

	const isSmall = width < 500

	const circleSize = isSmall ? 28 : CIRCLE_SIZE
	const circleRadius = circleSize / 2
	const paddingX = isSmall ? 16 : PADDING_X
	const paddingY = isSmall ? 20 : PADDING_Y
	const iconSize = isSmall ? 16 : 24
	const fontSize = isSmall ? 10 : 16
	const circleTextSize = isSmall ? 10 : 13

	const handleSlotLayout = (index: number) => (event: any) => {
		const { x } = event.nativeEvent.layout
		setStepLayouts((prev) => {
			const next = [...prev]
			const current = next[index] || { slotX: 0, groupX: 0, groupWidth: 0 }
			next[index] = { ...current, slotX: x }
			return next
		})
	}

	const handleGroupLayout = (index: number) => (event: any) => {
		const { x, width } = event.nativeEvent.layout
		setStepLayouts((prev) => {
			const next = [...prev]
			const current = next[index] || { slotX: 0, groupX: 0, groupWidth: 0 }
			next[index] = { ...current, groupX: x, groupWidth: width }
			return next
		})
	}

	return (
		<View style={[styles.container, { paddingHorizontal: paddingX, paddingVertical: paddingY }]}>
			{steps.map((_, index) => {
				if (index >= steps.length - 1) return null
				const current = stepLayouts[index]
				const next = stepLayouts[index + 1]
				if (!current || !next) return null
				const currentAbsX = current.slotX + current.groupX
				const nextAbsX = next.slotX + next.groupX
				const startX = currentAbsX + current.groupWidth + 8
				const endX = nextAbsX - 8
				const lineWidth = endX - startX
				if (lineWidth <= 0) return null
				const isLineActive = safeStep > index + 1

				return (
					<View
						key={`line-${index}`}
						style={[
							styles.lineSegment,
							{ left: startX, width: lineWidth, top: paddingY + circleRadius - LINE_HEIGHT / 2 },
							isLineActive && styles.lineSegmentActive,
						]}
					/>
				)
			})}
			{steps.map((step, index) => {
				const stepNumber = index + 1
				const isActive = safeStep >= stepNumber
				const isCurrent = safeStep === stepNumber
				const isCompleted = safeStep > stepNumber
				const alignStyle =
					index === 0
						? styles.alignLeft
						: index === steps.length - 1
							? styles.alignRight
							: styles.alignCenter

				return (
					<View key={step.label} style={[styles.stepSlot, alignStyle]} onLayout={handleSlotLayout(index)}>
						<View style={styles.stepGroup} onLayout={handleGroupLayout(index)}>
							<View
								style={[
									styles.circle,
									{ width: circleSize, height: circleSize, borderRadius: circleRadius },
									isActive && styles.circleActive,
									isCompleted && styles.circleCompleted,
									isCurrent && styles.circleCurrent,
								]}
							>
								{isCompleted ? (
									<Feather name="check" size={iconSize} color="#FFFFFF" />
								) : (
									<Text
										style={[
											styles.circleText,
											{ fontSize: circleTextSize },
											isActive && styles.circleTextActive,
											isCurrent && styles.circleTextCurrent,
										]}
									>
										{stepNumber}
									</Text>
								)}
							</View>
							<Text
								style={[
									styles.label,
									{ fontSize, marginLeft: isSmall ? 4 : 8 },
									isActive && styles.labelActive,
									isCurrent && styles.labelCurrent,
								]}
							>
								{step.label}
							</Text>
						</View>
					</View>
				)
			})}
		</View>
	)
}

const styles = StyleSheet.create({
	container: {
		width: '100%',
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		backgroundColor: '#FFFFFF',
		position: 'relative',
	},
	lineSegment: {
		position: 'absolute',
		height: LINE_HEIGHT,
		backgroundColor: '#E2E8F0',
		borderRadius: 999,
		zIndex: 0,
	},
	lineSegmentActive: {
		backgroundColor: '#00A63E',
	},
	stepSlot: {
		flex: 1,
		zIndex: 1,
	},
	alignLeft: {
		alignItems: 'flex-start',
	},
	alignCenter: {
		alignItems: 'center',
	},
	alignRight: {
		alignItems: 'flex-end',
	},
	stepGroup: {
		flexDirection: 'row',
		alignItems: 'center',
	},
	circle: {
		borderWidth: 2,
		borderColor: '#CBD5E1',
		alignItems: 'center',
		justifyContent: 'center',
		backgroundColor: '#FFFFFF',
	},
	circleActive: {
		borderColor: '#22C55E',
	},
	circleCurrent: {
		borderColor: '#166BCA',
		backgroundColor: '#166BCA',
	},
	circleCompleted: {
		borderColor: '#00A63E',
		backgroundColor: '#00A63E',
	},
	circleText: {
		fontWeight: '700',
		color: '#94A3B8',
	},
	circleTextActive: {
		color: '#000000',
	},
	circleTextCurrent: {
		color: '#FFFFFF',
	},
	label: {
		fontWeight: '600',
		color: '#94A3B8',
		textAlign: 'left',
		flexShrink: 1,
	},
	labelActive: {
		color: '#314158',
	},
	labelCurrent: {
		color: '#166BCA',
	},
})