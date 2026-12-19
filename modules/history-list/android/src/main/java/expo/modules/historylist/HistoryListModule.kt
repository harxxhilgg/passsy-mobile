package expo.modules.historylist

import android.content.Context
import android.view.ViewGroup
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.ComposeView
import androidx.compose.ui.platform.ViewCompositionStrategy
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.setViewTreeLifecycleOwner
import androidx.savedstate.SavedStateRegistryOwner
import androidx.savedstate.setViewTreeSavedStateRegistryOwner
import expo.modules.kotlin.AppContext
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record
import expo.modules.kotlin.viewevent.EventDispatcher
import expo.modules.kotlin.views.ExpoView

class HistoryItemRecord : Record {
  @Field var id: String = ""
  @Field var site: String = ""
  @Field var action: String = "added"
  @Field var timeLabel: String = ""
  @Field var faviconUrl: String? = null
}

class HistoryThemeColors : Record {
  @Field var background: Int = 0
  @Field var surfaceContainer: Int = 0
  @Field var surfaceContainerHigh: Int = 0
  @Field var surfaceContainerHighest: Int = 0
  @Field var onSurface: Int = 0
  @Field var onSurfaceVariant: Int = 0
  @Field var outlineVariant: Int = 0
  @Field var primary: Int = 0
  @Field var error: Int = 0
  @Field var onError: Int = 0
  @Field var addedBg: Int = 0
  @Field var addedFg: Int = 0
  @Field var updatedBg: Int = 0
  @Field var updatedFg: Int = 0
  @Field var deletedBg: Int = 0
  @Field var deletedFg: Int = 0
}

data class HistoryListState(
  val items: List<HistoryItemRecord> = emptyList(),
  val isRefreshing: Boolean = false,
  val isSyncing: Boolean = false,
  val isFiltered: Boolean = false,
  val filterLabel: String? = null,
  val colors: HistoryThemeColors = HistoryThemeColors(),
)

class HistoryListView(
  context: Context,
  appContext: AppContext,
) : ExpoView(context, appContext) {
  override val shouldUseAndroidLayout = true

  private val onRefresh by EventDispatcher()
  private val onDelete by EventDispatcher()
  private val onOpenFilter by EventDispatcher()

  private var needsLayoutOnAttach = false
  private var hasSetContent = false

  private val composeView = ComposeView(context).apply {
    layoutParams = ViewGroup.LayoutParams(
      ViewGroup.LayoutParams.MATCH_PARENT,
      ViewGroup.LayoutParams.MATCH_PARENT,
    )
    setViewCompositionStrategy(ViewCompositionStrategy.DisposeOnViewTreeLifecycleDestroyed)
  }

  var state by mutableStateOf(HistoryListState())

  init {
    addView(composeView)
  }

  override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
    if (!isAttachedToWindow) {
      needsLayoutOnAttach = true
      setMeasuredDimension(
        MeasureSpec.getSize(widthMeasureSpec),
        MeasureSpec.getSize(heightMeasureSpec),
      )
      return
    }
    super.onMeasure(widthMeasureSpec, heightMeasureSpec)
  }

  override fun onLayout(changed: Boolean, left: Int, top: Int, right: Int, bottom: Int) {
    if (!isAttachedToWindow) {
      return
    }
    super.onLayout(changed, left, top, right, bottom)
    composeView.layout(0, 0, right - left, bottom - top)
  }

  override fun onAttachedToWindow() {
    super.onAttachedToWindow()
    if (!hasSetContent) {
      hasSetContent = true
      val activity = appContext.currentActivity
      if (activity is LifecycleOwner) {
        composeView.setViewTreeLifecycleOwner(activity)
      }
      if (activity is SavedStateRegistryOwner) {
        composeView.setViewTreeSavedStateRegistryOwner(activity)
      }
      composeView.setContent {
        HistoryListScreenContent(
          state = state,
          onRefresh = { onRefresh(emptyMap()) },
          onDelete = { id -> onDelete(mapOf("id" to id)) },
          onOpenFilter = { onOpenFilter(emptyMap()) },
        )
      }
    }
    if (needsLayoutOnAttach) {
      needsLayoutOnAttach = false
      post { requestLayout() }
    }
  }
}

class HistoryListModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("HistoryList")

    View(HistoryListView::class) {
      Events("onRefresh", "onDelete", "onOpenFilter")

      Prop("items") { view: HistoryListView, items: List<HistoryItemRecord> ->
        view.state = view.state.copy(items = items)
      }

      Prop("isRefreshing") { view: HistoryListView, isRefreshing: Boolean ->
        view.state = view.state.copy(isRefreshing = isRefreshing)
      }

      Prop("isSyncing") { view: HistoryListView, isSyncing: Boolean ->
        view.state = view.state.copy(isSyncing = isSyncing)
      }

      Prop("isFiltered") { view: HistoryListView, isFiltered: Boolean ->
        view.state = view.state.copy(isFiltered = isFiltered)
      }

      Prop("filterLabel") { view: HistoryListView, filterLabel: String? ->
        view.state = view.state.copy(filterLabel = filterLabel)
      }

      Prop("colors") { view: HistoryListView, colors: HistoryThemeColors ->
        view.state = view.state.copy(colors = colors)
      }
    }
  }
}
